// definim structura unui produs primit de la server
export interface Product {
    code: number;
    name: string;
}

// definim starea locala a unui item in procesul de upload
// 'draft' = adaugat local, 'submitting' = se trimite, 'submitted' = succes, 'failed' = eroare [cite: 17, 18]
export type ItemStatus = 'draft' | 'submitting' | 'submitted' | 'failed';

 // definim structura unui item (produs inventariat) [cite: 4]
export interface Item {
    code: number;
    name: string; // pastram numele pentru afisare in ui
    quantity: number;
    status: ItemStatus; // stare pentru interfata (sync status)
}

 // raspunsul paginat de la server pentru produse [cite: 7]
export interface ProductResponse {
    total: number;
    page: number;
    products: Product[];
}