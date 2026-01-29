import React from 'react';
import {
    IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
    IonList, IonFab, IonFabButton, IonIcon, IonButtons, IonButton
} from '@ionic/react';
import { add, cloudUpload } from 'ionicons/icons';
import { usePackageContext } from '../context/MyContext';
import WorklistItem from '../components/WorklistItem';
import StatsWidget from '../components/StatsWidget';
import { useHistory } from 'react-router';

const Home: React.FC = () => {
    const { worklist, updateLocalStatus, syncData, connectionStatus } = usePackageContext();
    const history = useHistory();

    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    <IonTitle>Worklist ({connectionStatus})</IonTitle>
                    <IonButtons slot="end">
                        {/* butonul de sync manual */}
                        <IonButton onClick={syncData}>
                            Sync
                            <IonIcon slot="end" icon={cloudUpload} />
                        </IonButton>
                    </IonButtons>
                </IonToolbar>
            </IonHeader>

            <IonContent>
                {/* widget statistica */}
                <StatsWidget items={worklist} />

                {/* lista pachete locale */}
                <IonList>
                    {worklist.length === 0 ? (
                        <div className="ion-padding ion-text-center">
                            Lista e goala. Adauga din catalog.
                        </div>
                    ) : (
                        worklist.map(pkg => (
                            <WorklistItem
                                key={pkg.code}
                                pkg={pkg}
                                onStatusChange={updateLocalStatus}
                            />
                        ))
                    )}
                </IonList>

                {/* buton plutitor navigare spre catalog */}
                <IonFab vertical="bottom" horizontal="end" slot="fixed">
                    <IonFabButton onClick={() => history.push('/catalog')}>
                        <IonIcon icon={add} />
                    </IonFabButton>
                </IonFab>
            </IonContent>
        </IonPage>
    );
};

export default Home;