import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PostsResponse } from '../models/post.model';

@Injectable({
  providedIn: 'root',
})
export class FavoriteService {
  private apiUrl = `${environment.apiUrl}/favorites`;

  constructor(private http: HttpClient) {}

  getFavorites(page = 1, pageSize = 20): Observable<PostsResponse> {
    return this.http.get<PostsResponse>(this.apiUrl, {
      params: { page: page.toString(), pageSize: pageSize.toString() },
    });
  }

  addFavorite(postId: number): Observable<any> {
    return this.http.post(this.apiUrl, { postId });
  }

  removeFavorite(postId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/post/${postId}`);
  }

  checkFavorite(postId: number): Observable<{ success: boolean; data: { isFavorited: boolean } }> {
    return this.http.get<{ success: boolean; data: { isFavorited: boolean } }>(
      `${this.apiUrl}/check/${postId}`
    );
  }
}
