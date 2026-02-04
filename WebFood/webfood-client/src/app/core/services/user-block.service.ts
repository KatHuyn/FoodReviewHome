import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface BlockedUser {
    id: number;
    createdAt: Date;
    user: {
        id: number;
        username: string;
        avatar?: string;
    };
}

export interface BlockStatus {
    isBlocked: boolean;
    isBlockedBy: boolean;
}

export interface BlockedIds {
    blockedIds: number[];
    blockedByIds: number[];
}

@Injectable({
    providedIn: 'root',
})
export class UserBlockService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/UserBlocks`;

    blockUser(userId: number): Observable<{ success: boolean; message: string }> {
        return this.http.post<{ success: boolean; message: string }>(`${this.apiUrl}/${userId}`, {});
    }

    unblockUser(userId: number): Observable<{ success: boolean; message: string }> {
        return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/${userId}`);
    }

    getBlockedUsers(): Observable<{ success: boolean; data: BlockedUser[] }> {
        return this.http.get<{ success: boolean; data: BlockedUser[] }>(this.apiUrl);
    }

    checkBlockStatus(userId: number): Observable<{ success: boolean; data: BlockStatus }> {
        return this.http.get<{ success: boolean; data: BlockStatus }>(`${this.apiUrl}/status/${userId}`);
    }

    getBlockedIds(): Observable<{ success: boolean; data: BlockedIds }> {
        return this.http.get<{ success: boolean; data: BlockedIds }>(`${this.apiUrl}/ids`);
    }
}
