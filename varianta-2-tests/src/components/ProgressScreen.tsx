import React from 'react';
import { IonButton, IonProgressBar, IonText } from '@ionic/react';
import { useMyContext } from '../context/MyContext';

const ProgressScreen: React.FC = () => {
    const { downloadProgress, downloadError, retryDownload } = useMyContext();
    const { current, total } = downloadProgress;
    const progressValue = total > 0 ? current / total : 0;

    return (
        <div className="ion-padding ion-text-center" style={{ marginTop: '100px' }}>
            <IonText>
                [cite_start]{/* afisam "Downloading m/n" [cite: 8] */}
                <h2>Downloading {current} / {total}</h2>
            </IonText>

            <IonProgressBar value={progressValue} buffer={1}></IonProgressBar>

            {downloadError && (
                <div style={{ marginTop: '20px' }}>
                    <p style={{ color: 'red' }}>{downloadError}</p>
                    [cite_start]{/* buton de retry daca pica netul [cite: 10] */}
                    <IonButton color="danger" onClick={retryDownload}>
                        Retry Download
                    </IonButton>
                </div>
            )}
        </div>
    );
};

export default ProgressScreen;