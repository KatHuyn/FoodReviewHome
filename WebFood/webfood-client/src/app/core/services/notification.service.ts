import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Notification {
    id: number;
    userId: number;
    type: string;
    content: string;
    targetId?: number;
    actorId?: number;
    actorName?: string;
    actorAvatar?: string;
    isRead: boolean;
    createdAt: string;
}

interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
}

@Injectable({
    providedIn: 'root'
})
export class NotificationService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/notifications`;

    unreadCount = signal(0);
    notifications = signal<Notification[]>([]);

    // API mới: server lấy userId từ JWT token, không cần truyền trong URL
    getMyNotifications(unreadOnly = false, page = 1, pageSize = 20): Observable<ApiResponse<Notification[]>> {
        return this.http.get<ApiResponse<Notification[]>>(
            `${this.apiUrl}?unreadOnly=${unreadOnly}&page=${page}&pageSize=${pageSize}`
        ).pipe(
            tap(response => {
                if (response.success) {
                    this.notifications.set(response.data);
                }
            })
        );
    }

    getMyUnreadCount(): Observable<ApiResponse<{ count: number }>> {
        return this.http.get<ApiResponse<{ count: number }>>(`${this.apiUrl}/unread-count`).pipe(
            tap(response => {
                if (response.success) {
                    this.unreadCount.set(response.data.count);
                }
            })
        );
    }

    markAsRead(notificationId: number): Observable<ApiResponse<boolean>> {
        return this.http.put<ApiResponse<boolean>>(`${this.apiUrl}/${notificationId}/read`, {});
    }

    markAllAsRead(): Observable<ApiResponse<boolean>> {
        return this.http.put<ApiResponse<boolean>>(`${this.apiUrl}/read-all`, {}).pipe(
            tap(() => {
                this.unreadCount.set(0);
                const updated = this.notifications().map(n => ({ ...n, isRead: true }));
                this.notifications.set(updated);
            })
        );
    }

    deleteNotification(notificationId: number): Observable<ApiResponse<string>> {
        return this.http.delete<ApiResponse<string>>(`${this.apiUrl}/${notificationId}`);
    }
}
