import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Post,
  PostsResponse,
  PostResponse,
  CreatePostRequest,
} from '../models/post.model';

@Injectable({
  providedIn: 'root',
})
export class PostService {
  private apiUrl = `${environment.apiUrl}/posts`;

  constructor(private http: HttpClient) { }

  getPosts(options?: {
    search?: string;
    categoryId?: number;
    page?: number;
    pageSize?: number;
  }): Observable<PostsResponse> {
    let params = new HttpParams();

    if (options?.search) {
      params = params.set('search', options.search);
    }
    if (options?.categoryId) {
      params = params.set('categoryId', options.categoryId.toString());
    }
    if (options?.page) {
      params = params.set('page', options.page.toString());
    }
    if (options?.pageSize) {
      params = params.set('pageSize', options.pageSize.toString());
    }

    return this.http.get<PostsResponse>(this.apiUrl, { params });
  }

  searchPosts(options: {
    keyword?: string;
    ingredient?: string;
    categoryId?: number;
    difficulty?: string;
    maxCookingTime?: number;
    page?: number;
    pageSize?: number;
  }): Observable<PostsResponse> {
    let params = new HttpParams();

    if (options.keyword) {
      params = params.set('keyword', options.keyword);
    }
    if (options.ingredient) {
      params = params.set('ingredient', options.ingredient);
    }
    if (options.categoryId) {
      params = params.set('categoryId', options.categoryId.toString());
    }
    if (options.difficulty) {
      params = params.set('difficulty', options.difficulty);
    }
    if (options.maxCookingTime) {
      params = params.set('maxCookingTime', options.maxCookingTime.toString());
    }
    if (options.page) {
      params = params.set('page', options.page.toString());
    }
    if (options.pageSize) {
      params = params.set('pageSize', options.pageSize.toString());
    }

    return this.http.get<PostsResponse>(`${this.apiUrl}/search`, { params });
  }

  getPost(id: number): Observable<PostResponse> {
    return this.http.get<PostResponse>(`${this.apiUrl}/${id}`);
  }

  createPost(post: CreatePostRequest): Observable<PostResponse> {
    return this.http.post<PostResponse>(this.apiUrl, post);
  }

  updatePost(id: number, post: Partial<CreatePostRequest>): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, post);
  }

  deletePost(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  getPostsByUser(userId: number, page = 1, pageSize = 20): Observable<PostsResponse> {
    return this.http.get<PostsResponse>(`${this.apiUrl}/user/${userId}`, {
      params: new HttpParams()
        .set('page', page.toString())
        .set('pageSize', pageSize.toString()),
    });
  }

  getPopularPosts(limit = 10): Observable<PostsResponse> {
    return this.http.get<PostsResponse>(`${this.apiUrl}`, {
      params: new HttpParams().set('pageSize', limit.toString()),
    });
  }

  // Lấy tất cả bài viết của user hiện tại (bao gồm pending, rejected)
  getMyPosts(page = 1, pageSize = 20): Observable<PostsResponse> {
    return this.http.get<PostsResponse>(`${this.apiUrl}/my-posts`, {
      params: new HttpParams()
        .set('page', page.toString())
        .set('pageSize', pageSize.toString()),
    });
  }
}

