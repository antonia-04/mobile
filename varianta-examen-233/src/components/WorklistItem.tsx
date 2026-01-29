import React from 'react';
import { IonItem, IonLabel, IonButton, IonBadge, IonIcon } from '@ionic/react';
import { cube, checkmarkDone } from 'ionicons/icons';
import { Package } from '../core';

interface Props {
    pkg: Package;
    onStatusChange: (code: string, status: 'picked' | 'packed') => void;
}

const WorklistItem: React.FC<Props> = ({ pkg, onStatusChange }) => {
    // determinam culoarea in functie de eroare sau status
    const itemColor = pkg.syncError || pkg.status === 'cancelled' ? 'danger' : 'light';

    return (
        <IonItem color={itemColor}>
            <IonLabel className="ion-text-wrap">
                <h2>{pkg.code} - {pkg.name}</h2>
                <p>Zona: {pkg.zone} | Categorie: {pkg.category}</p>

                {/* afisare eroare sync daca exista */}
                {pkg.syncError && <p style={{ color: 'red', fontWeight: 'bold' }}>Eroare: {pkg.syncError}</p>}

                {/* badge pentru status local */}
                {pkg.localStatus && <IonBadge color="primary">{pkg.localStatus.toUpperCase()}</IonBadge>}
            </IonLabel>

            {/* butoane actiune locala */}
            {pkg.status !== 'cancelled' && (
                <div slot="end" style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <IonButton
                        size="small"
                        fill={pkg.localStatus === 'picked' ? 'solid' : 'outline'}
                        onClick={() => onStatusChange(pkg.code, 'picked')}
                    >
                        Pick
                        <IonIcon icon={cube} slot="end" />
                    </IonButton>

                    <IonButton
                        size="small"
                        color="success"
                        fill={pkg.localStatus === 'packed' ? 'solid' : 'outline'}
                        onClick={() => onStatusChange(pkg.code, 'packed')}
                        disabled={pkg.localStatus !== 'picked' && pkg.localStatus !== 'packed'} // logic: trebuie sa fie picked inainte de packed? nu e specificat, dar e logic. lasam liber pt test
                    >
                        Pack
                        <IonIcon icon={checkmarkDone} slot="end" />
                    </IonButton>
                </div>
            )}
        </IonItem>
    );
};

export default WorklistItem;