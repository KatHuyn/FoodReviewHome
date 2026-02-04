export interface Message {
    id: number;
    senderId: number;
    senderUsername?: string;
    senderAvatar?: string;
    receiverId: number;
    receiverUsername?: string;
    content: string;
    isRead: boolean;
    createdAt: Date;
}

export interface Conversation {
    id: number;
    otherUserId: number;
    otherUserUsername?: string;
    otherUserAvatar?: string;
    lastMessage?: string;
    lastMessageAt?: Date;
    unreadCount: number;
}

export interface ConversationDetail {
    conversationId: number;
    otherUserId: number;
    otherUserUsername?: string;
    otherUserAvatar?: string;
    messages: Message[];
}

export interface SendMessageRequest {
    receiverId: number;
    content: string;
}

export interface AIChatMessage {
    role: 'user' | 'assistant';
    content: string;
    relatedRecipes?: any[];
    timestamp: Date;
}
