import React from 'react';
import { IonProgressBar, IonText } from '@ionic/react';
import { Package } from '../core';

interface Props {
    items: Package[];
}

const StatsWidget: React.FC<Props> = ({ items }) => {
    const total = items.length;
    // consideram procesat daca e 'packed'
    const packed = items.filter(i => i.localStatus === 'packed').length;
    const progress = total > 0 ? packed / total : 0;

    return (
        <div style={{ padding: '10px', background: '#f0f0f0' }}>
            <IonText>
                <h6 style={{ margin: 0 }}>Progres Pachete: {packed} din {total}</h6>
            </IonText>
            <IonProgressBar value={progress} color="success" style={{ marginTop: '5px' }} />
        </div>
    );
};

export default StatsWidget;