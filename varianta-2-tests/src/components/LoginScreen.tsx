import React, { useState } from 'react';
import { IonButton, IonInput, IonItem, IonLabel, IonContent } from '@ionic/react';
import { useMyContext } from '../context/MyContext';

const LoginScreen: React.FC = () => {
    const [userId, setUserId] = useState('');
    const { login } = useMyContext();

    return (
        <div className="ion-padding" style={{ marginTop: '50px' }}>
            <IonItem>
                <IonLabel position="floating">Enter User ID (e.g. p1)</IonLabel>
                <IonInput value={userId} onIonChange={e => setUserId(e.detail.value!)} />
            </IonItem>
            <IonButton expand="block" onClick={() => login(userId)} disabled={!userId}>
                Login
            </IonButton>
        </div>
    );
};

export default LoginScreen;