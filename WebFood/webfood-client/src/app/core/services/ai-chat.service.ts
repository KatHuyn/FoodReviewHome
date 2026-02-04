import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AIChatResponse {
    success: boolean;
    response: string;
    relatedRecipes?: any[];
}

@Injectable({
    providedIn: 'root',
})
export class AIChatService {
    private apiUrl = `${environment.apiUrl}/AIChat`;

    constructor(private http: HttpClient) { }

    sendMessage(message: string): Observable<AIChatResponse> {
        return this.http.post<AIChatResponse>(this.apiUrl, { message });
    }
}
