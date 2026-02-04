import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

@Injectable({
  providedIn: 'root',
})
export class LikeService {
  private apiUrl = `${environment.apiUrl}/likes`;

  constructor(private http: HttpClient) {}

  likePost(postId: number): Observable<any> {
    return this.http.post(this.apiUrl, { postId });
  }

  unlikePost(postId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/post/${postId}`);
  }

  checkLiked(postId: number): Observable<{ success: boolean; data: { isLiked: boolean } }> {
    return this.http.get<{ success: boolean; data: { isLiked: boolean } }>(
      `${this.apiUrl}/check/${postId}`
    );
  }
}
