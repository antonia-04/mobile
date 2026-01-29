import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { MessageProvider } from './context/MessageContext'; // <-- IMPORTA ASTA

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(
    <React.StrictMode>
        <MessageProvider> {/* <-- ADAUGA ASTA AICI */}
            <App />
        </MessageProvider> {/* <-- SI AICI */}
    </React.StrictMode>
);