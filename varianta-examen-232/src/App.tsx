// src/App.tsx
import { Redirect, Route } from 'react-router-dom';
import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import Home from './pages/Home';
import { InventoryProvider } from './context/InventoryContext';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';
/* ... alte importuri css standard Ionic ... */

setupIonicReact();

const App: React.FC = () => (
    <IonApp>
        <InventoryProvider>
            <IonReactRouter>
                <IonRouterOutlet>
                    <Route exact path="/home">
                        <Home />
                    </Route>
                    <Route exact path="/">
                        <Redirect to="/home" />
                    </Route>
                </IonRouterOutlet>
            </IonReactRouter>
        </InventoryProvider>
    </IonApp>
);

export default App;