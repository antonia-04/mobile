import React, { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Product, Item, ProductResponse, ItemStatus } from '../core';

interface InventoryContextType {
    products: Product[];
    items: Item[];
    downloadMessage: string;
    isDownloading: boolean;
    canDownload: boolean;   // controleaza activarea butonului download
    addProductItem: (code: number, name: string, quantity: number) => void;
    startDownload: () => void;
    uploadItems: () => void;
}

export const InventoryContext = createContext<InventoryContextType>({} as InventoryContextType);
// chei pentru local storage
const STORAGE_KEY_PRODUCTS = 'inventory_products';
const STORAGE_KEY_ITEMS = 'inventory_items';
const STORAGE_KEY_NEXT_PAGE = 'inventory_next_page'; // pentru a relua download-ul
const STORAGE_KEY_DOWNLOAD_STATUS = 'inventory_download_status'; // succes/esuat
const SERVER_URL = 'http://localhost:3000';
const WS_URL = 'ws://localhost:3000';

export const InventoryProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    // starea produselor descarcate
    const [products, setProducts] = useState<Product[]>([]);
    // starea itemilor inventariati de utilizator
    const [items, setItems] = useState<Item[]>([]);

    // stari pentru procesul de descarcare
    const [downloadMessage, setDownloadMessage] = useState<string>('');   // [cite: 6, 8]
    const [isDownloading, setIsDownloading] = useState<boolean>(false);
    const [nextPage, setNextPage] = useState<number>(1);   // retinem pagina urmatoare pentru reluare [cite: 10]
    const [canDownload, setCanDownload] = useState<boolean>(false); // buton activ sau nu
    const [initialized, setInitialized] = useState<boolean>(false);
    const [shouldStartDownload, setShouldStartDownload] = useState<boolean>(false);

      // 1. initializare: incarcare din local storage si decizie download
    useEffect(() => {
        console.log('[INIT] Initializing InventoryContext...');
        const storedProds = localStorage.getItem(STORAGE_KEY_PRODUCTS);
        const storedItems = localStorage.getItem(STORAGE_KEY_ITEMS);
        const storedNextPage = localStorage.getItem(STORAGE_KEY_NEXT_PAGE);
        const storedDownloadStatus = localStorage.getItem(STORAGE_KEY_DOWNLOAD_STATUS);

        let parsedProds: Product[] | null = null;

        // incarcam datele persistate pentru a afisa interfata
        if (storedProds) {
            parsedProds = JSON.parse(storedProds);
            if (parsedProds && parsedProds.length > 0){
                console.log(`[INIT] Loaded ${parsedProds.length} products from localStorage`);
                setProducts(parsedProds);
            }
        } else {
            console.log('[INIT] No products in localStorage');
        }

        if (storedItems) {
            const loadedItems: Item[] = JSON.parse(storedItems);
            console.log(` [INIT] Loaded ${loadedItems.length} items from localStorage`);
            // resetam itemele in stare 'submitting' la 'draft' (upload intrerupt)
            const resetItems = loadedItems.map(item =>
                item.status === 'submitting' ? { ...item, status: 'draft' as ItemStatus } : item
            );
            const resetCount = loadedItems.filter(i => i.status === 'submitting').length;
            if (resetCount > 0) {
                console.log(` [INIT] Reset ${resetCount} interrupted items from 'submitting' to 'draft'`);
            }
            setItems(resetItems);
        } else {
            console.log('[INIT] No items in localStorage');
        }

        // incarcam nextPage din localStorage
        if (storedNextPage) {
            const pageNum = parseInt(storedNextPage, 10);
            console.log(`[INIT] Loaded nextPage from localStorage: ${pageNum}`);
            setNextPage(pageNum);
        }

        // LOGICA DE AUTO-DOWNLOAD:
        // Cerinta 1: La pornirea aplicatiei, incepe descarcarea informatiilor despre produse
        // INTOTDEAUNA porneste descarcarea la startup (pentru a avea date fresh de pe server)

        const failedPage = storedNextPage ? parseInt(storedNextPage, 10) : 1;
        const isIncompleteDownload = storedDownloadStatus === 'failed' && failedPage > 1;

        if (isIncompleteDownload) {
            // Download anterior a esuat la o pagina > 1 -> avem date partiale
            // NU download automat, lasa user sa decida daca vrea sa continue
            console.log(` [INIT] Incomplete download detected - failed at page ${failedPage}`);
            console.log(`[INIT] Using ${parsedProds?.length || 0} cached products from pages 1-${failedPage - 1}`);
            setCanDownload(true); // activeaza butonul pentru retry
            setDownloadMessage(`Download failed at page ${failedPage}. Click Download to retry.`);
        } else {
            // Toate celelalte cazuri -> DOWNLOAD AUTOMAT la pornire (Cerinta 1)
            // - Prima pornire (fara produse)
            // - Repornire cu produse (descarca paginile noi daca exista)
            console.log('⬇[INIT] Starting automatic download at startup...');
            if (storedProds) {
                console.log(`[INIT] Found ${parsedProds?.length || 0} cached products`);
                console.log(`[INIT] Will continue from page ${failedPage}`);
            }
            setShouldStartDownload(true);
        }

        setInitialized(true);
    }, []);

      // 2. persistenta: salvam in storage la orice modificare
    useEffect(() => {
        if (initialized) {
            localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products));
            console.log(`[STORAGE] Saved ${products.length} products to localStorage`);
        }
    }, [products, initialized]);

    useEffect(() => {
        if (initialized) {
            localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(items));
            console.log(`[STORAGE] Saved ${items.length} items to localStorage`);
        }
    }, [items, initialized]);

    // Persistam si nextPage pentru a relua download-ul de unde a ramas
    useEffect(() => {
        if (initialized) {
            localStorage.setItem(STORAGE_KEY_NEXT_PAGE, nextPage.toString());
            console.log(` [STORAGE] Saved nextPage to localStorage: ${nextPage}`);
        }
    }, [nextPage, initialized]);

      // 3. websocket: ascultam notificarile serverului
    useEffect(() => {
        console.log(' [WS] Connecting to WebSocket:', WS_URL);
        const ws = new WebSocket(WS_URL);

        ws.onopen = () => {
            console.log('[WS] WebSocket connected successfully');
        };

        ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                console.log(' [WS] Received message:', data);

                if (data.event === 'productsChanged') {
                    console.log(' [WS] Products changed notification - enabling Download button');
                    // activam butonul de download la notificare
                    // NU resetam nextPage! Pastram valoarea pentru a continua de unde am ramas
                    setCanDownload(true);
                    setDownloadMessage('New products available on server. Click Download to update.');
                    // Resetam si statusul de download
                    localStorage.setItem(STORAGE_KEY_DOWNLOAD_STATUS, 'pending');
                }
            } catch (e) {
                console.error(' [WS] Error parsing message:', e);
            }
        };

        ws.onerror = (error) => {
            console.error(' [WS] WebSocket error:', error);
        };

        ws.onclose = () => {
            console.log(' [WS] WebSocket disconnected');
        };

        return () => {
            console.log(' [WS] Closing WebSocket connection');
            ws.close();
        };
    }, []);

      // functia recursiva de descarcare paginata
    const downloadProducts = useCallback(async (startPage: number) => {
        console.log(`⬇ [DOWNLOAD] Starting download from page ${startPage}`);
        setIsDownloading(true);
        setCanDownload(false); // dezactivam butonul in timpul descarcarii
        setDownloadMessage('Downloading ...'); // mesaj initial

        let currentPage = startPage;
        let totalPages = 0;
        let totalProductsOnServer = 0;

        // IMPORTANT: Daca continuam de la o pagina > 1, pastram produsele existente
        // Daca incepem de la pagina 1, resetam tot
        let currentProducts = startPage === 1 ? [] : [...products];
        console.log(` [DOWNLOAD] ${startPage === 1 ? 'Starting fresh download' : `Continuing from page ${startPage} with ${products.length} existing products`}`);

        try {
            // prima cerere pentru a afla numarul total de pagini
            console.log(` [DOWNLOAD] Fetching page ${currentPage}...`);
            const firstResponse = await fetch(`${SERVER_URL}/product?page=${currentPage}`);
            if (!firstResponse.ok) throw new Error('Network response was not ok');

            const firstData: ProductResponse = await firstResponse.json();
            totalProductsOnServer = firstData.total;
            totalPages = Math.ceil(firstData.total / 10);
            console.log(`[DOWNLOAD] Total products: ${firstData.total}, Total pages: ${totalPages}`);

            // VERIFICARE: Daca startPage > totalPages, inseamna ca nu mai sunt pagini noi
            if (startPage > totalPages) {
                console.log(` [DOWNLOAD] No new pages to download (startPage ${startPage} > totalPages ${totalPages})`);
                setDownloadMessage('No new products available. Already up to date.');
                setNextPage(totalPages + 1); // pastram nextPage pentru viitor
                setCanDownload(false);
                setIsDownloading(false);
                localStorage.setItem(STORAGE_KEY_DOWNLOAD_STATUS, 'success');
                return; // iesim, nu e nimic de descarcat
            }

            // VERIFICARE CRITICĂ: Dacă continuăm de la o pagină > 1, dar totalul de produse
            // pe server s-a schimbat (server restart), trebuie să reluăm de la pagina 1!
            if (startPage > 1) {
                const expectedMinProducts = (startPage - 1) * 10; // minim produse care ar trebui să existe
                if (totalProductsOnServer < expectedMinProducts) {
                    console.warn(` [DOWNLOAD] Server data mismatch detected!`);
                    console.warn(`   Expected at least ${expectedMinProducts} products (for continuing from page ${startPage})`);
                    console.warn(`   But server only has ${totalProductsOnServer} products total`);
                    console.warn(`    Server probably restarted - restarting download from page 1`);

                    // Server s-a resetat! Reluăm de la pagina 1
                    setDownloadMessage('Server data changed. Restarting download from page 1...');
                    await new Promise(resolve => setTimeout(resolve, 1000)); // scurt delay pentru user să vadă mesajul

                    // Apelăm recursiv cu pagina 1
                    setIsDownloading(false);
                    downloadProducts(1);
                    return; // oprim execuția curentă
                }
            }

            // acum ca stim totalPages, afisam mesajul pentru pagina curenta
            setDownloadMessage(`Downloading ${currentPage}/${totalPages}`);
            console.log(`[DOWNLOAD] Page ${currentPage}/${totalPages} - Received ${firstData.products.length} products`);

            // adaugam produsele primite de la prima pagina
            currentProducts = [...currentProducts, ...firstData.products];
            currentPage++;

            // continuam cu restul paginilor
            while (currentPage <= totalPages) {
                // actualizam mesajul de progres INAINTE de fetch
                setDownloadMessage(`Downloading ${currentPage}/${totalPages}`);
                console.log(` [DOWNLOAD] Fetching page ${currentPage}/${totalPages}...`);

                const response = await fetch(`${SERVER_URL}/product?page=${currentPage}`);
                if (!response.ok) throw new Error('Network response was not ok');

                const data: ProductResponse = await response.json();
                console.log(` [DOWNLOAD] Page ${currentPage}/${totalPages} - Received ${data.products.length} products`);

                // adaugam produsele primite
                currentProducts = [...currentProducts, ...data.products];

                // pregatim pagina urmatoare
                currentPage++;
            }

            // succes: toate paginile descarcate
            setProducts(currentProducts);
            console.log(` [DOWNLOAD] Download complete! Total products: ${currentProducts.length}`);
            console.log(`📦 [DOWNLOAD] Sample products:`, currentProducts.slice(0, 5));
            setDownloadMessage('Download complete');

            // IMPORTANT: Salvam totalPages + 1 ca nextPage pentru a continua de acolo data viitoare
            // Astfel, daca serverul adauga noi pagini, vom descarca doar paginile noi
            setNextPage(totalPages + 1);
            console.log(` [DOWNLOAD] Next download will start from page ${totalPages + 1}`);

            setCanDownload(false);   // buton inactiv la succes

            // Salvam statusul de succes
            localStorage.setItem(STORAGE_KEY_DOWNLOAD_STATUS, 'success');
            console.log(` [STORAGE] Download status: success`);

        } catch (err) {
            // eroare: descarcare esuata
            console.error(` [DOWNLOAD] Download failed at page ${currentPage}:`, err);
            setDownloadMessage(`Download failed at page ${currentPage}.`);
            setNextPage(currentPage);   // tinem minte unde a crapat pentru retry
            setCanDownload(true);   // permitem reluarea

            // Salvam statusul de esec
            localStorage.setItem(STORAGE_KEY_DOWNLOAD_STATUS, 'failed');
            console.log(` [STORAGE] Download status: failed at page ${currentPage}`);
        } finally {
            setIsDownloading(false);
            console.log(` [DOWNLOAD] Download process finished`);
        }
    }, [products]);

    // 4. Trigger download automatically at startup if no products in storage
    useEffect(() => {
        if (shouldStartDownload && initialized) {
            console.log('[AUTO-DOWNLOAD] Triggering automatic download from page 1...');
            setShouldStartDownload(false);
            downloadProducts(1);
        }
    }, [shouldStartDownload, initialized, downloadProducts]);

    // wrapper pentru butonul din ui
    const startDownload = () => {
        // daca e un retry, continuam de la nextPage, altfel de la 1
        if (nextPage > 1) {
            console.log(`🔄 [MANUAL-DOWNLOAD] User clicked Download - Retrying from page ${nextPage}`);
        } else {
            console.log(`🔄 [MANUAL-DOWNLOAD] User clicked Download - Starting fresh from page 1`);
        }
        downloadProducts(nextPage);
    };

      // adaugarea unui item in lista locala
    const addProductItem = (code: number, name: string, quantity: number) => {
        const newItem: Item = { code, name, quantity, status: 'draft' };
        console.log(`[ITEM] Adding new item: ${name} (Code: ${code}, Qty: ${quantity})`);
        setItems(prev => {
            console.log(`[ITEM] Total items after add: ${prev.length + 1}`);
            return [...prev, newItem];
        });
    };

      // logica de upload secvential (pe rand)
    const uploadItems = async () => {
        const itemsToUpload = items.map((it, index) => ({ ...it, index })); // pastram indexul original
        const totalItems = itemsToUpload.filter(it => it.status !== 'submitted').length;

        console.log(`[UPLOAD] Starting upload of ${totalItems} items (skipping ${itemsToUpload.length - totalItems} already submitted)`);

        for (let i = 0; i < itemsToUpload.length; i++) {
            const item = itemsToUpload[i];
            // procesam doar ce nu e deja trimis cu succes
            if (item.status === 'submitted') {
                console.log(`[UPLOAD] Skipping item ${i + 1}: ${item.name} (already submitted)`);
                continue;
            }

            console.log(`[UPLOAD] Processing item ${i + 1}/${itemsToUpload.length}: ${item.name} (Code: ${item.code}, Qty: ${item.quantity})`);
            // marcam ca submitting
            updateItemStatus(item.index, 'submitting');

            try {
                const res = await fetch(`${SERVER_URL}/item`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ code: item.code, quantity: item.quantity })
                });

                if (res.ok) {
                    console.log(`[UPLOAD] Item ${i + 1} submitted successfully: ${item.name}`);
                    // marcam ca submitted
                    updateItemStatus(item.index, 'submitted');
                } else {
                    console.error(`[UPLOAD] Item ${i + 1} failed (HTTP ${res.status}): ${item.name}`);
                    // marcam ca failed
                    updateItemStatus(item.index, 'failed');
                }
            } catch (error) {
                console.error(`[UPLOAD] Item ${i + 1} failed (network error): ${item.name}`, error);
                // eroare retea
                updateItemStatus(item.index, 'failed');
            }
        }

        const successCount = items.filter(it => it.status === 'submitted').length;
        const failedCount = items.filter(it => it.status === 'failed').length;
        console.log(`[UPLOAD] Upload complete - Success: ${successCount}, Failed: ${failedCount}, Total: ${items.length}`);
    };

    const updateItemStatus = (index: number, status: ItemStatus) => {
        setItems(current => {
            const newItems = [...current];
            const item = newItems[index];
            console.log(`[STATUS] Item "${item.name}" status: ${item.status} → ${status}`);
            newItems[index] = { ...newItems[index], status };
            return newItems;
        });
    };

    return (
        <InventoryContext.Provider value={{
            products,
            items,
            downloadMessage,
            isDownloading,
            canDownload,
            addProductItem,
            startDownload,
            uploadItems
        }}>
            {children}
        </InventoryContext.Provider>
    );
};
