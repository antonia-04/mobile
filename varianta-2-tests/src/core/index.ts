// definim structura unei intrebari exact ca pe server [cite: 2]
export interface Question {
    id: number;
    text: string;
    options: number[];
    indexCorrectOption: number;
}

// raspunsul de la autentificare [cite: 5]
export interface AuthResponse {
    token: string;
    questionIds: number[];
}

// starea globala a aplicatiei
export interface AppState {
    token: string | null;      // id-ul userului (ex: p1)
    questions: Question[];     // lista intrebari descarcate + cele venite pe ws
    answers: Record<number, number>; // mapare id_intrebare -> index_optiune_aleasa

// starea pentru procesul de download [cite: 8, 10]
    isDownloading: boolean;
    downloadError: string | null;
    downloadProgress: {
        current: number; // m
        total: number;   // n
    };

    // lista de id-uri care trebuie descarcate (primita la login)
    pendingQuestionIds: number[];
}