import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Comment,
  CommentsResponse,
  CreateCommentRequest,
} from '../models/comment.model';

@Injectable({
  providedIn: 'root',
})
export class CommentService {
  private apiUrl = `${environment.apiUrl}/comments`;

  constructor(private http: HttpClient) {}

  getCommentsByPost(postId: number): Observable<CommentsResponse> {
    return this.http.get<CommentsResponse>(`${this.apiUrl}/post/${postId}`);
  }

  createComment(comment: CreateCommentRequest): Observable<any> {
    return this.http.post(this.apiUrl, comment);
  }

  updateComment(id: number, content: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, { content });
  }

  deleteComment(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
