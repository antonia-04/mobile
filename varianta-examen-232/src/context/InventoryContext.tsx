// src/context/InventoryContext.tsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import { InventoryItem } from '../core';
import { IonToast } from '@ionic/react';

interface InventoryContextType {
    items: InventoryItem[];
    zone: string | null;
    isLoading: boolean; // loading global (ws)
    globalError: string | null;
    filterDiscrepancies: boolean;
    setZone: (z: string) => void;
    updateCount: (code: number, val: number) => void;
    toggleFilter: () => void;
    performAudit: () => Promise<void>;
    dismissError: () => void;
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export const InventoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [items, setItems] = useState<InventoryItem[]>([]);
    const [zone, setZoneState] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [globalError, setGlobalError] = useState<string | null>(null);
    const [filterDiscrepancies, setFilterDiscrepancies] = useState<boolean>(false);

    // initializare la pornire: incarcam din localstorage
    useEffect(() => {
        const loadData = async () => {
            const storedZone = localStorage.getItem('audit_zone');
            if (storedZone) setZoneState(storedZone);

            const storedItems = localStorage.getItem('audit_items');
            if (storedItems) {
                // daca exista date locale, le afisam
                setItems(JSON.parse(storedItems));
            }
            // NU conectam la WS aici - se va conecta DOAR dupa setarea zonei
        };
        loadData();
    }, []);

    // persista lista local la orice modificare
    useEffect(() => {
        if (items.length > 0) {
            localStorage.setItem('audit_items', JSON.stringify(items));
        }
    }, [items]);

    const connectWebSocket = () => {
        // loading indicator pana primim lista
        setIsLoading(true);
        const ws = new WebSocket('ws://localhost:3000');

        ws.onopen = () => {
            console.log('ws connected');
        };

        ws.onmessage = (event) => {
            try {
                // primim lista de produse
                const data: InventoryItem[] = JSON.parse(event.data);
                const initializedItems = data.map(it => ({
                    ...it,
                    counted: undefined, // initial nu e numarat
                    isSynced: false,
                    hasError: false,
                    isSending: false
                }));
                setItems(initializedItems);
                setIsLoading(false);
                ws.close(); // inchidem conexiunea dupa primire
            } catch (e) {
                console.error('ws parse error', e);
                setGlobalError('Eroare la procesarea datelor de la server.');
                setIsLoading(false);
            }
        };

        ws.onerror = (err) => {
            // erorile io raportate global
            console.error('ws error', err);
            setGlobalError('Nu s-a putut conecta la serverul de inventar.');
            setIsLoading(false);
        };
    };

    // cand zona este setata si nu avem items, conectam la WS
    useEffect(() => {
        if (zone && items.length === 0) {
            const storedItems = localStorage.getItem('audit_items');
            if (!storedItems) {
                connectWebSocket();
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [zone]);

    // setarea zonei
    const setZone = (z: string) => {
        setZoneState(z);
        localStorage.setItem('audit_zone', z);
    };

    // actualizare valoare numarata local
    const updateCount = (code: number, val: number) => {
        setItems(prev => prev.map(it =>
            it.code === code ? { ...it, counted: val, isSynced: false, hasError: false } : it
        ));
    };

    const toggleFilter = () => setFilterDiscrepancies(!filterDiscrepancies);

    // functia principala de audit
    const performAudit = async () => {
        if (!zone) {
            setGlobalError('Zona nu este definita!');
            return;
        }

        // identificam itemele care trebuie trimise
        // trimite elementele care n-au fost trimise SAU au esuat (hasError === true)
        const itemsToSend = items.filter(it =>
            it.counted !== undefined && !it.isSynced
        );

        if (itemsToSend.length === 0) {
            setGlobalError('Nu exista elemente de trimis.');
            return;
        }

        // marcam starea de loading (isSending) pentru itemele in curs
        setItems(prev => prev.map(it =>
            itemsToSend.find(x => x.code === it.code)
                ? { ...it, isSending: true, hasError: false }
                : it
        ));

        // operatii in paralel - folosim Promise.all pentru a executa TOATE in paralel
        const promises = itemsToSend.map(async (item) => {
            try {
                const payload = {
                    code: item.code,
                    counted: item.counted,
                    zone: zone
                };

                const response = await fetch('http://localhost:3000/audit', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (response.ok) {
                    // succes
                    setItems(prev => prev.map(it =>
                        it.code === item.code ? { ...it, isSynced: true, isSending: false, hasError: false } : it
                    ));
                    return { code: item.code, success: true };
                } else {
                    // eroare de la server (ex: 400 negative)
                    const errorText = await response.text();
                    console.error(`Server rejected item ${item.code}:`, errorText);
                    setItems(prev => prev.map(it =>
                        it.code === item.code ? { ...it, hasError: true, isSending: false, isSynced: false } : it
                    ));
                    return { code: item.code, success: false };
                }
            } catch (error) {
                // eroare retea sau logica server -> rosu
                console.error(`Error sending item ${item.code}`, error);
                setItems(prev => prev.map(it =>
                    it.code === item.code ? { ...it, hasError: true, isSending: false, isSynced: false } : it
                ));
                return { code: item.code, success: false };
            }
        });

        // asteptam toate operatiile sa se termine
        const results = await Promise.allSettled(promises);

        // verificam daca au fost erori
        const hasErrors = results.some(r => r.status === 'fulfilled' && !r.value.success);
        if (hasErrors) {
            setGlobalError('Au existat erori la sincronizare. Verificati elementele marcate cu rosu si incercati din nou.');
        } else {
            setGlobalError('Audit finalizat cu succes!');
        }
    };

    return (
        <InventoryContext.Provider value={{
            items, zone, isLoading, globalError, filterDiscrepancies,
            setZone, updateCount, toggleFilter, performAudit, dismissError: () => setGlobalError(null)
        }}>
            {children}
            <IonToast
                isOpen={!!globalError}
                message={globalError || ''}
                duration={3000}
                onDidDismiss={() => setGlobalError(null)}
                color={globalError?.includes('succes') ? 'success' : 'danger'}
            />
        </InventoryContext.Provider>
    );
};

export const useInventory = () => {
    const context = useContext(InventoryContext);
    if (!context) throw new Error('useInventory must be used within InventoryProvider');
    return context;
};