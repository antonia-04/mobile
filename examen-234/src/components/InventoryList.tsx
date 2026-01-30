import React, { useContext } from 'react';
import { IonList, IonItem, IonLabel, IonBadge, IonListHeader } from '@ionic/react';
import { InventoryContext } from '../context/InventoryContext';

export const InventoryList: React.FC = () => {
    const { items } = useContext(InventoryContext);   // lista prezentata in interfata

    // functie helper pentru culoarea badge-ului in functie de status
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'submitted': return 'success';
            case 'failed': return 'danger';
            case 'submitting': return 'warning';
            default: return 'medium';
        }
    };

    return (
        <IonList>
            <IonListHeader>
                <IonLabel>Inventory Items</IonLabel>
            </IonListHeader>

            {items.length === 0 && <IonItem><IonLabel>No items added yet.</IonLabel></IonItem>}

            {items.map((item, idx) => (
                <IonItem key={idx} className="inventory-item">
                    <IonLabel>
                        <h2>{item.name}</h2>
                        <p>Code: {item.code} | Qty: {item.quantity}</p>
                    </IonLabel>
                      {/* afisare text status [cite: 17, 18] */}
                    <IonBadge color={getStatusColor(item.status)}>
                        {item.status}
                    </IonBadge>
                </IonItem>
            ))}
        </IonList>
    );
};