// src/pages/Home.tsx
import React from 'react';
import {
    IonContent,
    IonHeader,
    IonPage,
    IonTitle,
    IonToolbar,
    IonList,
    IonLoading,
    IonFooter,
    IonButton,
    IonToggle,
    IonLabel,
    IonItem
} from '@ionic/react';
import { useInventory } from '../context/InventoryContext';
import ZoneInput from '../components/ZoneInput';
import InventoryItemComp from '../components/InventoryItemComp';

const Home: React.FC = () => {
    const {
        items,
        isLoading,
        performAudit,
        filterDiscrepancies,
        toggleFilter,
        zone
    } = useInventory();

    // filtrare lista
    const visibleItems = filterDiscrepancies
        ? items.filter(it => it.counted !== undefined && it.counted !== it.quantity)
        : items;

    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    <IonTitle>Audit Depozit</IonTitle>
                </IonToolbar>
            </IonHeader>

            <IonContent fullscreen>
                {/* Loading global pentru WS */}
                <IonLoading isOpen={isLoading} message="Descarcare inventar..." />

                {/* Input zona */}
                <ZoneInput />

                {/* Control Filtrare */}
                {items.length > 0 && (
                    <IonItem lines="none">
                        <IonLabel>Arată doar discrepanțe</IonLabel>
                        <IonToggle
                            checked={filterDiscrepancies}
                            onIonChange={toggleFilter}
                        />
                    </IonItem>
                )}

                {/* Lista Produse */}
                <IonList>
                    {visibleItems.map(item => (
                        <InventoryItemComp key={item.code} item={item} />
                    ))}
                </IonList>
            </IonContent>

            {/* Buton Audit Complete */}
            {zone && items.length > 0 && (
                <IonFooter>
                    <IonToolbar>
                        <IonButton expand="full" onClick={performAudit}>
                            Audit Complete / Retry Failed
                        </IonButton>
                    </IonToolbar>
                </IonFooter>
            )}
        </IonPage>
    );
};

export default Home;