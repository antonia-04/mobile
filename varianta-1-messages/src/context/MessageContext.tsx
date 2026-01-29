import React, { createContext, useState, useEffect, useCallback, useContext } from 'react';
import { Message } from '../core';

interface MessageContextType {
    messages: Message[];
    fetchMessages: () => Promise<void>;
    markAsRead: (message: Message) => Promise<void>;
    connected: boolean;
}

const MessageContext = createContext<MessageContextType | undefined>(undefined);

export const MessageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [connected, setConnected] = useState<boolean>(false);

    const baseUrl = 'http://localhost:3000';

    // 1. Initializare: LocalStorage + Server Fetch
    const fetchMessages = useCallback(async () => {
        try {
            // Offline first: incarcam ce avem salvat
            const localData = localStorage.getItem('messages');
            if (localData) {
                setMessages(JSON.parse(localData));
            }

            // Online: cerem date noi
            const response = await fetch(`${baseUrl}/message`);
            if (response.ok) {
                const data = await response.json();
                setMessages(data);
                setConnected(true);
                localStorage.setItem('messages', JSON.stringify(data));
            } else {
                setConnected(false);
            }
        } catch (err) {
            console.log('Network error, using local data');
            setConnected(false);
        }
    }, []);

    // 2. WebSocket: Ascultam mesaje noi in timp real
    useEffect(() => {
        fetchMessages();

        const ws = new WebSocket('ws://localhost:3000');

        ws.onopen = () => {
            console.log('WS Connected');
            setConnected(true);
        };

        ws.onmessage = (event) => {
            const newMessage = JSON.parse(event.data);
            setMessages(prev => {
                // Evitam duplicatele
                if (prev.find(m => m.id === newMessage.id)) return prev;

                const updated = [...prev, newMessage];
                localStorage.setItem('messages', JSON.stringify(updated));
                return updated;
            });
        };

        ws.onclose = () => setConnected(false);
        return () => ws.close();
    }, [fetchMessages]);

    // 3. Mark as Read (PUT)
    const markAsRead = async (message: Message) => {
        if (message.read) return;

        // Optimistic Update: Facem update local instant
        const updatedMessage = { ...message, read: true };

        setMessages(prev => {
            const newList = prev.map(m => m.id === message.id ? updatedMessage : m);
            localStorage.setItem('messages', JSON.stringify(newList));
            return newList;
        });

        try {
            const res = await fetch(`${baseUrl}/message/${message.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedMessage)
            });
            if (!res.ok) throw new Error('Server update failed');
        } catch (error) {
            console.error('Offline logic: marked as read locally only');
        }
    };

    return (
        <MessageContext.Provider value={{ messages, fetchMessages, markAsRead, connected }}>
            {children}
        </MessageContext.Provider>
    );
};

export const useMessages = () => {
    const context = useContext(MessageContext);
    if (!context) throw new Error('useMessages must be used within MessageProvider');
    return context;
};