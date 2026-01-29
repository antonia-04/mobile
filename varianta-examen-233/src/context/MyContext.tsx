import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify'; // sau foloseste ionic toast
import { Package, PagedResponse } from '../core';

interface AppContextType {
    worklist: Package[];
    addToWorklist: (pkg: Package) => void;
    updateLocalStatus: (code: string, status: 'picked' | 'packed') => void;
    syncData: () => Promise<void>;
    searchPackages: (page: number, query: string) => Promise<PagedResponse | null>;
    isOffline: boolean;
    connectionStatus: string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // Incarcare initiala din localStorage SINCRON pentru a evita pierderea datelor
    const [worklist, setWorklist] = useState<Package[]>(() => {
        const saved = localStorage.getItem('worklist');
        return saved ? JSON.parse(saved) : [];
    });
    const [connectionStatus, setConnectionStatus] = useState<string>('Connecting...');
    const ws = useRef<WebSocket | null>(null);
    const isConnected = useRef<boolean>(false); // previne reconectari multiple
    const SERVER_URL = 'http://localhost:3000';
    const WS_URL = 'ws://localhost:3000';

    // 1. initializare WebSocket o singura data
    useEffect(() => {
        initWebSocket();

        // cleanup la websocket cand se demonteaza
        return () => {
            isConnected.current = false;
            if (ws.current) {
                ws.current.close();
                ws.current = null;
            }
        };
    }, []);

    // 2. persistenta automata: orice modificare in worklist se salveaza
    useEffect(() => {
        localStorage.setItem('worklist', JSON.stringify(worklist));
    }, [worklist]);

    // logica websocket - previne conexiuni multiple
    const initWebSocket = () => {
        // Nu reconecta daca deja exista conexiune activa
        if (ws.current && ws.current.readyState === WebSocket.OPEN) {
            return;
        }

        ws.current = new WebSocket(WS_URL);

        ws.current.onopen = () => {
            isConnected.current = true;
            setConnectionStatus('Online');
        };

        ws.current.onclose = () => {
            setConnectionStatus('Offline');
            isConnected.current = false;
            // retry logic simplu - doar daca componenta e inca montata
            setTimeout(() => {
                if (!isConnected.current) {
                    initWebSocket();
                }
            }, 3000);
        };

        ws.current.onmessage = (event) => {
            const message = JSON.parse(event.data);

            // cerinta 5: marcare pachet anulat de server in timp real
            if (message.type === 'packageCancelled') {
                handleServerCancellation(message.code);
            }
        };
    };

    const handleServerCancellation = (code: string) => {
        // Verificam INAINTE de setWorklist daca pachetul exista si nu e deja anulat
        const currentWorklist = JSON.parse(localStorage.getItem('worklist') || '[]');
        const pkg = currentWorklist.find((p: Package) => p.code === code);

        if (!pkg || pkg.status === 'cancelled') {
            return; // nu facem nimic
        }

        // Afisam toast cu ID unic pentru a preveni duplicatele
        toast.error(`Pachetul ${code} a fost ANULAT de sistem!`, {
            toastId: `cancelled-${code}` // previne duplicate
        });

        setWorklist((prev) =>
            prev.map((p) => {
                if (p.code === code) {
                    return { ...p, status: 'cancelled', syncError: 'Cancelled by Server' };
                }
                return p;
            })
        );
    };

    // cerinta 3: adaugare in worklist
    const addToWorklist = (pkg: Package) => {
        const exists = worklist.find((p) => p.code === pkg.code);
        if (exists) {
            toast.warn('Pachetul este deja in lista!');
            return;
        }
        // adaugam cu status local initial (undefined sau picked direct daca vrei)
        setWorklist([...worklist, { ...pkg, localStatus: undefined }]);
        toast.success('Adaugat in worklist');
    };

    // cerinta 1: schimbare status local
    const updateLocalStatus = (code: string, status: 'picked' | 'packed') => {
        setWorklist((prev) =>
            prev.map((p) => (p.code === code ? { ...p, localStatus: status } : p))
        );
    };

    // cerinta 2: cautare pe server
    const searchPackages = async (page: number, query: string): Promise<PagedResponse | null> => {
        try {
            const res = await axios.get(`${SERVER_URL}/packages`, {
                params: { page, q: query }
            });
            return res.data;
        } catch (error) {
            console.error('Search failed', error);
            toast.error('Nu se poate cauta. Verificati conexiunea.');
            return null;
        }
    };

    // cerinta 4: sincronizare
    const syncData = async () => {
        const toSync = worklist.filter((p) => p.localStatus === 'packed');

        if (toSync.length === 0) {
            toast.info('Nimic de sincronizat (doar status "packed" se trimite).');
            return;
        }

        for (const item of toSync) {
            try {
                await axios.post(`${SERVER_URL}/sync`, { code: item.code });
                // succes: stergem din lista locala
                setWorklist((prev) => prev.filter((p) => p.code !== item.code));
                toast.success(`Sincronizat: ${item.code}`);
            } catch (error: unknown) {
                // eroare: marcam cu rosu (syncError)
                const axiosError = error as { response?: { data?: { error?: string } } };
                const errMsg = axiosError.response?.data?.error || 'Eroare conexiune';
                setWorklist((prev) =>
                    prev.map((p) =>
                        p.code === item.code ? { ...p, syncError: errMsg } : p
                    )
                );
            }
        }
    };

    return (
        <AppContext.Provider
            value={{
                worklist,
                addToWorklist,
                updateLocalStatus,
                syncData,
                searchPackages,
                isOffline: connectionStatus !== 'Online',
                connectionStatus
            }}
        >
            {children}
        </AppContext.Provider>
    );
};

export const usePackageContext = () => {
    const context = useContext(AppContext);
    if (!context) throw new Error('usePackageContext must be used within AppProvider');
    return context;
};