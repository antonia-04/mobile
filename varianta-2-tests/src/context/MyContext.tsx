import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Question, AuthResponse } from '../core';

interface MyContextType {
    token: string | null;
    questions: Question[];
    answers: Record<number, number>;
    isDownloading: boolean;
    downloadError: string | null;
    downloadProgress: { current: number; total: number };

    login: (userId: string) => Promise<void>;
    retryDownload: () => void;
    submitAnswer: (questionId: number, optionIndex: number) => void;
    connected: boolean;
}

const MyContext = createContext<MyContextType | undefined>(undefined);

export const MyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // starea principala
    const [token, setToken] = useState<string | null>(null);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [answers, setAnswers] = useState<Record<number, number>>({});
    const [pendingIds, setPendingIds] = useState<number[]>([]);

    // starea pentru download ui
    const [isDownloading, setIsDownloading] = useState(false);
    const [downloadError, setDownloadError] = useState<string | null>(null);
    const [downloadProgress, setDownloadProgress] = useState({ current: 0, total: 0 });
    const [connected, setConnected] = useState(false);

    const baseUrl = 'http://localhost:3000';

     // initializare: incarcam datele din localstorage la pornire (offline first) [cite: 17]
    useEffect(() => {
        const savedToken = localStorage.getItem('token');
        const savedQuestions = localStorage.getItem('questions');
        const savedAnswers = localStorage.getItem('answers');
        const savedPending = localStorage.getItem('pendingIds');

        if (savedToken) setToken(savedToken);
        if (savedQuestions) setQuestions(JSON.parse(savedQuestions));
        if (savedAnswers) setAnswers(JSON.parse(savedAnswers));
        if (savedPending) setPendingIds(JSON.parse(savedPending));
    }, []);

    // functie helper pentru a salva totul local
    const persistData = (
        newToken?: string,
        newQuestions?: Question[],
        newAnswers?: Record<number, number>,
        newPending?: number[]
    ) => {
        if (newToken !== undefined) localStorage.setItem('token', newToken);
        if (newQuestions !== undefined) localStorage.setItem('questions', JSON.stringify(newQuestions));
        if (newAnswers !== undefined) localStorage.setItem('answers', JSON.stringify(newAnswers));
        if (newPending !== undefined) localStorage.setItem('pendingIds', JSON.stringify(newPending));
    };

     // 1. logica de login [cite: 4, 5]
    const login = async (userId: string) => {
        try {
            setDownloadError(null);
            const res = await fetch(`${baseUrl}/auth`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: userId })
            });

            if (!res.ok) throw new Error('Auth failed');

            const data: AuthResponse = await res.json();

            // salvam tokenul si lista de id-uri de descarcat
            setToken(data.token);
            setPendingIds(data.questionIds);
            setDownloadProgress({ current: 0, total: data.questionIds.length });

            persistData(data.token, undefined, undefined, data.questionIds);

             // pornim descarcarea imediat [cite: 6]
            startDownloadProcess(data.questionIds, []);
        } catch (err) {
            alert('Login failed: Server offline or invalid ID');
        }
    };

     // 2. logica de download secvential [cite: 7, 8]
    const startDownloadProcess = useCallback(async (idsToFetch: number[], currentQuestions: Question[]) => {
        setIsDownloading(true);
        setDownloadError(null);

        // facem copie ca sa nu modificam state-ul direct in loop
        const downloadedList = [...currentQuestions];
        let successCount = currentQuestions.length; // daca dam retry, continuam de unde am ramas

        try {
            // iteram prin id-uri. daca am descarcat deja intrebarea (la retry), o sarim
            for (const id of idsToFetch) {
                // verificam daca o avem deja (pentru retry logic)
                if (downloadedList.find(q => q.id === id)) continue;

                const res = await fetch(`${baseUrl}/question/${id}`);
                if (!res.ok) throw new Error(`Failed to fetch question ${id}`);

                const question: Question = await res.json();
                downloadedList.push(question);
                successCount++;

                 // actualizam progresul vizual "m/n" [cite: 8]
                setDownloadProgress({
                    current: successCount,
                    total: idsToFetch.length
                });

                // salvam partial in caz ca pica netul
                setQuestions([...downloadedList]);
                persistData(undefined, [...downloadedList]);
            }

            // download complet
            setIsDownloading(false);
            setPendingIds([]); // nu mai avem nimic in asteptare
            persistData(undefined, undefined, undefined, []);

        } catch (err) {
             // eroare la download - afisam butonul de retry [cite: 10]
            console.log('Download interrupted');
            setDownloadError('Connection lost. Please retry.');
            setIsDownloading(false);
        }
    }, []);

     // wrapper pentru butonul de retry [cite: 10]
    const retryDownload = () => {
        // reluam procesul cu aceleasi id-uri, dar lista existenta de intrebari
        if (pendingIds.length > 0) {
            startDownloadProcess(pendingIds, questions);
        }
    };

     // 3. logica de raspuns (salvare locala) [cite: 17]
    const submitAnswer = (questionId: number, optionIndex: number) => {
        setAnswers(prev => {
            const newAnswers = { ...prev, [questionId]: optionIndex };
            persistData(undefined, undefined, newAnswers);
            return newAnswers;
        });
    };

// 4. websocket pentru intrebari noi [cite: 18]
    useEffect(() => {
        // ne conectam doar daca suntem logati
        if (!token) return;

        const ws = new WebSocket('ws://localhost:3000');

        ws.onopen = () => {
            console.log('WS Connected');
            setConnected(true);
        };

        ws.onmessage = (event) => {
            try {
                const newQuestion: Question = JSON.parse(event.data);
                console.log('New question received:', newQuestion);

                setQuestions(prev => {
                    // evitam duplicatele
                    if (prev.find(q => q.id === newQuestion.id)) return prev;
                    const updated = [...prev, newQuestion];
                    persistData(undefined, updated); // salvam si noile intrebari
                    return updated;
                });
            } catch (e) {
                console.error('WS parse error', e);
            }
        };

        ws.onclose = () => setConnected(false);
        return () => ws.close();
    }, [token]);

    return (
        <MyContext.Provider value={{
            token, questions, answers,
            isDownloading, downloadError, downloadProgress,
            login, retryDownload, submitAnswer, connected
        }}>
            {children}
        </MyContext.Provider>
    );
};

export const useMyContext = () => {
    const context = useContext(MyContext);
    if (!context) throw new Error('useMyContext must be used within MyProvider');
    return context;
};