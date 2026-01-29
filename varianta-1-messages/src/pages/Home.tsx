import {
    IonContent,
    IonHeader,
    IonPage,
    IonTitle,
    IonToolbar,
    IonBadge
} from '@ionic/react';
import UserList from '../components/UserList';
import { useMessages } from '../context/MessageContext';

const Home: React.FC = () => {
    const { connected } = useMessages();

    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    <IonTitle>
                        Messages App
                        <IonBadge
                            color={connected ? "success" : "medium"}
                            className="status-badge"
                            style={{ marginLeft: '10px', fontSize: '0.8rem' }}
                        >
                            {connected ? "Online" : "Offline"}
                        </IonBadge>
                    </IonTitle>
                </IonToolbar>
            </IonHeader>

            <IonContent fullscreen>
                <UserList />
            </IonContent>
        </IonPage>
    );
};

export default Home;