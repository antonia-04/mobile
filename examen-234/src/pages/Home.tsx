import React, { useContext } from 'react';
import {
    IonContent, IonHeader, IonPage, IonTitle, IonToolbar,
    IonButton, IonProgressBar, IonFooter, IonText
} from '@ionic/react';
import { InventoryContext } from '../context/InventoryContext';
import { ProductAdder } from '../components/ProductAdder';
import { InventoryList } from '../components/InventoryList';

const Home: React.FC = () => {
    const {
        downloadMessage,
        isDownloading,
        canDownload,
        startDownload,
        uploadItems
    } = useContext(InventoryContext);

    return (
        <IonPage>
            <IonHeader>
                <IonToolbar color="primary">
                    <IonTitle color="white">Inventory App</IonTitle>
                </IonToolbar>
                {/* bara de stare pentru download */}
                <IonToolbar color="light">
                    <IonText className="ion-padding-start">
                        <small><strong>{downloadMessage}</strong></small>
                    </IonText>
                    {isDownloading && <IonProgressBar type="indeterminate" />}

                      {/* Buton Download: activ doar la eroare sau notificare ws  */}
                    <IonButton
                        slot="end"
                        size="small"
                        disabled={!canDownload || isDownloading}
                        onClick={startDownload}
                    >
                        Download
                    </IonButton>
                </IonToolbar>
            </IonHeader>

            <IonContent fullscreen>

                {/* sectiunea 4 & 5: Cautare si Adaugare */}
                <ProductAdder />

                <div style={{ borderTop: '2px solid #e9d5ff', margin: '20px 0' }}></div>

                {/* sectiunea 5: Lista elementelor introduse */}
                <InventoryList />

            </IonContent>

            <IonFooter>
                <IonToolbar>
                      {/* sectiunea 6: Buton Upload  */}
                    <IonButton expand="block" color="primary" onClick={uploadItems}>
                        Upload Items
                    </IonButton>
                </IonToolbar>
            </IonFooter>
        </IonPage>
    );
};

export default Home;