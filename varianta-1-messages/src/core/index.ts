export interface Message {
    id: number;
    text: string;
    read: boolean;
    sender: string;
    created: number;
}

export interface MessageState {
    messages: Message[];
    connected: boolean;
}