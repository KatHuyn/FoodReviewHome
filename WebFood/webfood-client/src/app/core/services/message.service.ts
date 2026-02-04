import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Conversation, ConversationDetail, Message, SendMessageRequest } from '../models/message.model';

export interface MessagesResponse {
    success: boolean;
    data: Conversation[] | ConversationDetail | Message | number;
}

@Injectable({
    providedIn: 'root',
})
export class MessageService {
    private apiUrl = `${environment.apiUrl}/messages`;
    private newMessage$ = new Subject<Message>();

    constructor(private http: HttpClient) { }

    getConversations(): Observable<{ success: boolean; data: Conversation[] }> {
        return this.http.get<{ success: boolean; data: Conversation[] }>(`${this.apiUrl}/conversations`);
    }

    getConversation(otherUserId: number): Observable<{ success: boolean; data: ConversationDetail }> {
        return this.http.get<{ success: boolean; data: ConversationDetail }>(`${this.apiUrl}/conversation/${otherUserId}`);
    }

    sendMessage(request: SendMessageRequest): Observable<{ success: boolean; data: Message }> {
        return this.http.post<{ success: boolean; data: Message }>(this.apiUrl, request);
    }

    getUnreadCount(): Observable<{ success: boolean; data: number }> {
        return this.http.get<{ success: boolean; data: number }>(`${this.apiUrl}/unread-count`);
    }

    markAsRead(conversationId: number): Observable<{ success: boolean }> {
        return this.http.post<{ success: boolean }>(`${this.apiUrl}/mark-read/${conversationId}`, {});
    }

    // For real-time message updates
    onNewMessage(): Observable<Message> {
        return this.newMessage$.asObservable();
    }

    notifyNewMessage(message: Message): void {
        this.newMessage$.next(message);
    }
}
