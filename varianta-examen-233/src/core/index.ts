// src/core/index.ts

export interface Package {
    id: number;
    code: string;
    name: string;
    category?: string;
    zone?: string;
    status: 'pending' | 'cancelled' | 'shipped'; // Statusul de la server

    // PROPRIETĂȚI LOCALE (Acestea lipsesc la tine acum!)
    // Semnul '?' inseamna ca sunt optionale (pot lipsi cand vin de pe server)
    localStatus?: 'picked' | 'packed';
    syncError?: string;
}

export interface PagedResponse {
    data: Package[];
    total: number;
    page: number;
    limit: number;
    hasMore: boolean;
}