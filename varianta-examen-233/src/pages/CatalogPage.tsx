import React, { useState, useEffect } from 'react';
import {
    IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
    IonSearchbar, IonList, IonItem, IonLabel, IonButton,
    IonInfiniteScroll, IonInfiniteScrollContent, IonButtons, IonBackButton
} from '@ionic/react';
import { usePackageContext } from '../context/MyContext';
import { Package } from '../core';

const CatalogPage: React.FC = () => {
    const { searchPackages, addToWorklist, worklist } = usePackageContext();
    const [items, setItems] = useState<Package[]>([]);
    const [page, setPage] = useState(1);
    const [query, setQuery] = useState('');
    const [hasMore, setHasMore] = useState(true);
    const [isLoading, setIsLoading] = useState(false);

    // functie incarcare date
    const fetchData = async (pageNum: number, q: string, reset: boolean = false) => {
        setIsLoading(true);
        const response = await searchPackages(pageNum, q);
        if (response) {
            setItems(prev => reset ? response.data : [...prev, ...response.data]);
            setHasMore(response.hasMore);
        } else {
            setHasMore(false);
        }
        setIsLoading(false);
    };

    // incarcare initiala cand se monteaza componenta
    useEffect(() => {
        fetchData(1, '', true);
    }, []);

    // efect cand se schimba query (pentru search)
    const handleSearch = (searchQuery: string) => {
        if (searchQuery === query) return; // nu reincarcam daca e acelasi query
        setQuery(searchQuery);
        setPage(1);
        setItems([]); // reset items
        fetchData(1, searchQuery, true);
    };

    // handler infinite scroll
    const loadMore = async (ev: CustomEvent<void>) => {
        if (isLoading || !hasMore) {
            (ev.target as HTMLIonInfiniteScrollElement).complete();
            return;
        }
        const nextPage = page + 1;
        await fetchData(nextPage, query);
        setPage(nextPage);
        (ev.target as HTMLIonInfiniteScrollElement).complete();
    };

    const isAdded = (code: string) => worklist.some(p => p.code === code);

    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start"><IonBackButton /></IonButtons>
                    <IonTitle>Catalog Global</IonTitle>
                </IonToolbar>
                <IonToolbar>
                    <IonSearchbar
                        debounce={500}
                        onIonInput={(e) => handleSearch(e.detail.value || '')}
                        placeholder="Cauta pachet..."
                    />
                </IonToolbar>
            </IonHeader>
            <IonContent>
                <IonList>
                    {items.map((p) => (
                        <IonItem key={p.id}>
                            <IonLabel>
                                <h2>{p.code}</h2>
                                <p>{p.name}</p>
                            </IonLabel>
                            <IonButton
                                slot="end"
                                disabled={isAdded(p.code)} // disable daca e deja in worklist
                                onClick={() => addToWorklist(p)}
                            >
                                {isAdded(p.code) ? 'Added' : 'Add to Worklist'}
                            </IonButton>
                        </IonItem>
                    ))}
                </IonList>

                <IonInfiniteScroll onIonInfinite={loadMore} disabled={!hasMore}>
                    <IonInfiniteScrollContent loadingText="Se incarca..." />
                </IonInfiniteScroll>
            </IonContent>
        </IonPage>
    );
};

export default CatalogPage;