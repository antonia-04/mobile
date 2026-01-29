import React, { useEffect } from 'react';
import { IonItem, IonLabel, IonNote } from '@ionic/react';
import { Message } from '../core';
import { useMessages } from '../context/MessageContext';

interface Props {
    message: Message;
    isVisible: boolean; // <-- CHEIA SOLUTIEI: Stim daca userul se uita la lista
}

const MessageItem: React.FC<Props> = ({ message, isVisible }) => {
    const { markAsRead } = useMessages();

    useEffect(() => {
        // Pornim timerul DOAR daca mesajul e necitit SI lista parinte e deschisa (vizibila)
        if (!message.read && isVisible) {
            const timer = setTimeout(() => {
                markAsRead(message);
            }, 1000); // 1 secunda

            return () => clearTimeout(timer);
        }
    }, [message, isVisible, markAsRead]);

    return (
        <IonItem>
            <IonLabel className={!message.read ? 'unread-animation' : ''} text-wrap>
                {message.text}
            </IonLabel>
            <IonNote slot="end" style={{ fontSize: '0.8em' }}>
                {new Date(message.created).toLocaleTimeString()}
            </IonNote>
        </IonItem>
    );
};

export default MessageItem;