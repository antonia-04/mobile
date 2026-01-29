// src/core/index.ts

export interface InventoryItem {
    code: number;
    name: string;
    quantity: number; // stocul scriptic (de la server)
    counted?: number; // stocul faptic (introdus de utilizator)
    isSynced?: boolean; // marcat true daca s-a trimis cu succes
    hasError?: boolean; // marcat true daca ultima trimitere a esuat
    isSending?: boolean; // indicator de loading pentru acest item
}

export interface AuditPayload {
    code: number;
    counted: number;
    zone: string;
}