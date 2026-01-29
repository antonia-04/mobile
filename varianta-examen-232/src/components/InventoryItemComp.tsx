// src/components/InventoryItemComp.tsx
import React, { useState } from 'react';
import { IonItem, IonLabel, IonInput, IonSpinner, IonIcon, IonButton } from '@ionic/react';
import { checkmarkCircle } from 'ionicons/icons';
import { InventoryItem } from '../core';
import { useInventory } from '../context/InventoryContext';

interface Props {
    item: InventoryItem;
}

const InventoryItemComp: React.FC<Props> = ({ item }) => {
    const { updateCount } = useInventory();
    const [isEditing, setIsEditing] = useState(false);
    const [tempVal, setTempVal] = useState<string>(item.counted !== undefined ? item.counted.toString() : '');

    const handleSave = () => {
        const num = parseInt(tempVal, 10);
        if (!isNaN(num)) {
            updateCount(item.code, num);
        }
        // dupa confirmare revine la readonly
        setIsEditing(false);
    };

    const handleKeyPress = (e: any) => {
        if (e.key === 'Enter') {
            handleSave();
        }
    };

    // daca are eroare (failed post), textul va fi rosu
    const textColor = item.hasError ? 'danger' : 'dark';

    return (
        <IonItem>
            <IonLabel className="ion-text-wrap">
                <h2>{item.name}</h2>
                <p>Cod: {item.code} | Scriptic: {item.quantity}</p>
            </IonLabel>

            <div slot="end" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>

                {/* indicator progres pentru acest item */}
                {item.isSending && <IonSpinner name="dots" color="primary" />}

                {/* indicator succes */}
                {item.isSynced && !item.isSending && <IonIcon icon={checkmarkCircle} color="success" />}

                {/* logica de editare vs afisare */}
                {isEditing ? (
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <IonInput
                            type="number"
                            value={tempVal}
                            onIonInput={e => setTempVal(e.detail.value!)}
                            onKeyPress={handleKeyPress}
                            style={{ border: '1px solid #ccc', width: '60px', marginRight: '5px' }}
                        />
                        <IonButton size="small" onClick={handleSave}>OK</IonButton>
                    </div>
                ) : (
                    <IonLabel
                        color={textColor}
                        onClick={() => setIsEditing(true)}
                        style={{
                            border: '1px dashed #999',
                            padding: '8px',
                            minWidth: '40px',
                            textAlign: 'center',
                            cursor: 'pointer'
                        }}
                    >
                        {/* text nemodificabil (pana la click) */}
                        {item.counted !== undefined ? item.counted : '-'}
                    </IonLabel>
                )}
            </div>
        </IonItem>
    );
};

export default InventoryItemComp;