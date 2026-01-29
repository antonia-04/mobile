import React, { useMemo, useState } from 'react';
import {
    IonAccordion,
    IonAccordionGroup,
    IonItem,
    IonLabel,
    IonBadge,
    IonList
} from '@ionic/react';
import { useMessages } from '../context/MessageContext';
import { Message } from '../core';
import MessageItem from './MessageItem';

const UserList: React.FC = () => {
    const { messages } = useMessages();
    // Retinem ID-ul userului expandat (deschis)
    const [expandedUser, setExpandedUser] = useState<string | null>(null);

    // Logica de grupare si sortare (optimizata cu useMemo)
    const groupedUsers = useMemo(() => {
        const groups: { [key: string]: Message[] } = {};

        // 1. Grupare
        messages.forEach(msg => {
            if (!groups[msg.sender]) groups[msg.sender] = [];
            groups[msg.sender].push(msg);
        });

        // 2. Transformare in array pentru sortare
        const userArray = Object.keys(groups).map(sender => {
            const userMessages = groups[sender];
            const unreadCount = userMessages.filter(m => !m.read).length;

            // Gasim timpul celui mai recent mesaj NECITIT pentru a sorta userii
            const lastUnreadTime = userMessages
                .filter(m => !m.read)
                .reduce((max, msg) => Math.max(max, msg.created), 0);

            // Sortam mesajele interne (cele mai noi sus)
            userMessages.sort((a, b) => b.created - a.created);

            return { sender, messages: userMessages, unreadCount, lastUnreadTime };
        });

        // 3. Sortam Userii: Cei cu activitate necitita recenta apar primii
        userArray.sort((a, b) => b.lastUnreadTime - a.lastUnreadTime);

        return userArray;
    }, [messages]);

    // Handler cand dam click pe un accordion
    const handleAccordionChange = (ev: any) => {
        setExpandedUser(ev.detail.value); // Salveaza numele sender-ului deschis
    };

    return (
        <IonAccordionGroup onIonChange={handleAccordionChange}>
            {groupedUsers.map((user) => (
                <IonAccordion key={user.sender} value={user.sender}>

                    {/* Header User */}
                    <IonItem slot="header" color="light">
                        <IonLabel>{user.sender}</IonLabel>
                        {user.unreadCount > 0 && (
                            <IonBadge slot="end" color="danger">{user.unreadCount}</IonBadge>
                        )}
                    </IonItem>

                    {/* Continut Mesaje */}
                    <div className="ion-padding" slot="content">
                        <IonList>
                            {user.messages.map(msg => (
                                <MessageItem
                                    key={msg.id}
                                    message={msg}
                                    // Aici trimitem informatia vitala: "Esti vizibil?"
                                    isVisible={expandedUser === user.sender}
                                />
                            ))}
                        </IonList>
                    </div>

                </IonAccordion>
            ))}
        </IonAccordionGroup>
    );
};

export default UserList;