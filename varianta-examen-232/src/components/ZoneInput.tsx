// src/components/ZoneInput.tsx
import React, { useState } from 'react';
import { IonItem, IonLabel, IonInput, IonButton, IonCard, IonCardContent } from '@ionic/react';
import { useInventory } from '../context/InventoryContext';

const ZoneInput: React.FC = () => {
    const { zone, setZone } = useInventory();
    const [inputVal, setInputVal] = useState('');

    // daca zona exista, nu se mai afiseaza inputul
    if (zone) return (
        <IonItem color="light">
            <IonLabel>Zona curentă: <b>{zone}</b></IonLabel>
        </IonItem>
    );

    return (
        <IonCard>
            <IonCardContent>
                <IonItem>
                    <IonLabel position="stacked">Introduceți Zona</IonLabel>
                    <IonInput
                        value={inputVal}
                        placeholder="Ex: Zona A"
                        onIonInput={e => setInputVal(e.detail.value!)}
                    />
                </IonItem>
                <IonButton expand="block" onClick={() => {
                    if(inputVal) setZone(inputVal);
                }}>
                    Set Zone
                </IonButton>
            </IonCardContent>
        </IonCard>
    );
};

export default ZoneInput;