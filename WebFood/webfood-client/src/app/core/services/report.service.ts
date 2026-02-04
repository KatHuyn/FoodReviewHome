import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface CreateReportRequest {
    type: 'post' | 'comment';
    targetId: number;
    reason: string;
    description?: string;
}

export interface Report {
    id: number;
    type: string;
    targetId: number;
    reason: string;
    description?: string;
    status: string;
    createdAt: string;
    resolvedAt?: string;
    reporter: {
        id: number;
        username: string;
        avatar?: string;
    };
}

export interface ReportStats {
    pending: number;
    reviewed: number;
    resolved: number;
    total: number;
}

@Injectable({
    providedIn: 'root',
})
export class ReportService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/reports`;

    createReport(request: CreateReportRequest): Observable<{ success: boolean; message: string }> {
        return this.http.post<{ success: boolean; message: string }>(this.apiUrl, request);
    }

    // Admin Methods
    getReports(status?: string, page: number = 1, pageSize: number = 20): Observable<{ success: boolean; data: { items: Report[]; totalCount: number } }> {
        const params = status && status !== 'all' ? `?status=${status}&page=${page}&pageSize=${pageSize}` : `?page=${page}&pageSize=${pageSize}`;
        return this.http.get<{ success: boolean; data: { items: Report[]; totalCount: number } }>(`${this.apiUrl}${params}`);
    }

    resolveReport(id: number, status: string): Observable<{ success: boolean; message: string }> {
        return this.http.put<{ success: boolean; message: string }>(`${this.apiUrl}/${id}/resolve`, { status });
    }

    getReportStats(): Observable<{ success: boolean; data: ReportStats }> {
        return this.http.get<{ success: boolean; data: ReportStats }>(`${this.apiUrl}/stats`);
    }
}
