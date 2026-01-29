// interfata pentru un pachet, include campuri de la server si locale
export interface Package {
    id: number;
    code: string; // cheia unica pentru sync
    name: string;
    category?: string;
    zone?: string;
    status: 'pending' | 'cancelled' | 'shipped'; // status server
    // proprietati locale
    localStatus?: 'picked' | 'packed'; // status in worklist
    syncError?: string; // pentru marcare cu rosu daca sync esueaza
}

// raspunsul de la endpoint-ul paginat
export interface PagedResponse {
    data: Package[];
    total: number;
    page: number;
    limit: number;
    hasMore: boolean;
}