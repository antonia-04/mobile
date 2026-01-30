import React, { useState, useEffect, useContext } from 'react';
import { IonItem, IonLabel, IonInput, IonList, IonButton, IonNote } from '@ionic/react';
import { InventoryContext } from '../context/InventoryContext';
import { Product } from '../core';

export const ProductAdder: React.FC = () => {
    const { products, addProductItem } = useContext(InventoryContext);

    const [searchTerm, setSearchTerm] = useState('');
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [quantity, setQuantity] = useState<number | undefined>();
    const [isSearching, setIsSearching] = useState(false);

    // logica de cautare cu debounce de 2 secunde
    useEffect(() => {
        if (!searchTerm) {
            setFilteredProducts([]);
            setIsSearching(false);
            return;
        }

        setIsSearching(true);
        // setam timer-ul
        const handler = setTimeout(() => {
            console.log('Searching for:', searchTerm);
            console.log('Total products available:', products.length);
            console.log('First 5 products:', products.slice(0, 5));

            // filtram produsele care contin secventa in nume
            const results = products
                .filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
                  .slice(0, 5); // afisam primele 5

            console.log('Search results:', results);
            setFilteredProducts(results);
            setIsSearching(false);
        }, 2000);   // 2 secunde intarziere

        // curatam timer-ul daca utilizatorul scrie iar
        return () => clearTimeout(handler);
    }, [searchTerm, products]);

    const handleSelect = (prod: Product) => {
        setSelectedProduct(prod);
        setFilteredProducts([]); // ascundem lista dupa selectie
        setSearchTerm(''); // curatam search-ul
    };

    const handleAdd = () => {
        if (selectedProduct && quantity) {
            // declansam actiunea de add din context
            addProductItem(selectedProduct.code, selectedProduct.name, quantity);
            // resetam formularul
            setSelectedProduct(null);
            setQuantity(undefined);
        }
    };

    return (
        <div className="ion-padding">
        {/* input cautare */}
        <IonItem>
        <IonLabel position="stacked">Search Product </IonLabel>
    <IonInput
    value={searchTerm}
    placeholder="Enter product name..."
    onIonChange={e => setSearchTerm(e.detail.value!)}
    />
    </IonItem>

    <IonNote className="ion-padding-start">
        {products.length} products loaded. {isSearching && 'Searching...'}
    </IonNote>

          {/* lista sugestii */}
        {filteredProducts.length > 0 && (
            <IonList className="search-results-list">
            {filteredProducts.map(p => (
                <IonItem key={p.code} button onClick={() => handleSelect(p)}>
                <IonLabel>{p.name} (Code: {p.code})</IonLabel>
            </IonItem>
            ))}
            </IonList>
        )}

        {/* show message if search completed but no results */}
        {!isSearching && searchTerm && filteredProducts.length === 0 && (
            <IonNote color="warning" className="ion-padding-start">
                No products found matching "{searchTerm}". Try searching for: a0, b0, c0, etc! ;)
            </IonNote>
        )}

          {/* formular cantitate pentru produs selectat */}
        {selectedProduct && (
            <div className="selected-product-box">
            <IonItem lines="none">
                <IonLabel>Selected: <b>{selectedProduct.name}</b></IonLabel>
        </IonItem>
        <IonItem>
        <IonLabel position="floating">Quantity</IonLabel>
            <IonInput
            type="number"
            value={quantity}
            onIonChange={e => setQuantity(parseInt(e.detail.value!, 10))}
            />
            </IonItem>
            <IonButton expand="block" onClick={handleAdd} className="ion-margin-top">
              Add
            </IonButton>
            </div>
        )}
        </div>
    );
    };