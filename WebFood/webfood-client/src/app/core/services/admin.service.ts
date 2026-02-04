import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AdminStats {
  totalUsers: number;
  totalPosts: number;
  pendingPosts: number;
  totalCategories: number;
  totalComments: number;
  blockedUsers: number;
}

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  bio?: string;
  avatar?: string;
  isActive: boolean;
  isBlocked: boolean;
  blockReason?: string;
  createdAt: Date;
  roleName?: string;
}

export interface AdminPost {
  id: number;
  title: string;
  description?: string;
  coverImage?: string;
  status: string;
  createdAt: Date;
  user: {
    id: number;
    username: string;
  };
  categoryName?: string;
}

export interface AdminComment {
  id: number;
  content: string;
  createdAt: Date;
  user: {
    id: number;
    username: string;
  };
  post: {
    id: number;
    title: string;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Dashboard Stats
  getStats(): Observable<{ success: boolean; data: AdminStats }> {
    return this.http.get<{ success: boolean; data: AdminStats }>(
      `${this.apiUrl}/admin/stats`
    );
  }

  // User Management
  getAllUsers(
    page = 1,
    pageSize = 20,
    includeBlocked = true
  ): Observable<{ success: boolean; data: PaginatedResponse<AdminUser> }> {
    return this.http.get<{ success: boolean; data: PaginatedResponse<AdminUser> }>(
      `${this.apiUrl}/admin/users?page=${page}&pageSize=${pageSize}&includeBlocked=${includeBlocked}`
    );
  }

  blockUser(
    userId: number,
    reason: string
  ): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.apiUrl}/users/${userId}/block`,
      { reason }
    );
  }

  unblockUser(userId: number): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.apiUrl}/users/${userId}/unblock`,
      {}
    );
  }

  deleteUser(userId: number): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(
      `${this.apiUrl}/users/${userId}`
    );
  }

  assignRole(userId: number, roleName: string): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.apiUrl}/roles/assign`,
      { userId, roleName }
    );
  }

  // Post Management
  getAllPosts(
    page = 1,
    pageSize = 20,
    status?: string
  ): Observable<{ success: boolean; data: PaginatedResponse<AdminPost> }> {
    let url = `${this.apiUrl}/admin/posts?page=${page}&pageSize=${pageSize}`;
    if (status) {
      url += `&status=${status}`;
    }
    return this.http.get<{ success: boolean; data: PaginatedResponse<AdminPost> }>(url);
  }

  approvePost(postId: number): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.apiUrl}/posts/${postId}/approve`,
      {}
    );
  }

  rejectPost(
    postId: number,
    reason: string
  ): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(
      `${this.apiUrl}/posts/${postId}/reject`,
      { reason }
    );
  }

  deletePost(postId: number): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(
      `${this.apiUrl}/posts/admin/${postId}`
    );
  }

  // Comment Management
  getAllComments(
    page = 1,
    pageSize = 20
  ): Observable<{ success: boolean; data: PaginatedResponse<AdminComment> }> {
    return this.http.get<{ success: boolean; data: PaginatedResponse<AdminComment> }>(
      `${this.apiUrl}/admin/comments?page=${page}&pageSize=${pageSize}`
    );
  }

  deleteComment(
    commentId: number
  ): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(
      `${this.apiUrl}/comments/${commentId}`
    );
  }

  // Category Management (sử dụng lại từ CategoryService nhưng thêm các method admin)
  getCategories(): Observable<{ success: boolean; data: any[] }> {
    return this.http.get<{ success: boolean; data: any[] }>(
      `${this.apiUrl}/categories`
    );
  }

  createCategory(category: {
    name: string;
    description?: string;
    imageUrl?: string;
  }): Observable<{ success: boolean; data: any }> {
    return this.http.post<{ success: boolean; data: any }>(
      `${this.apiUrl}/categories`,
      category
    );
  }

  updateCategory(
    id: number,
    category: { name?: string; description?: string; imageUrl?: string }
  ): Observable<{ success: boolean; data: any }> {
    return this.http.put<{ success: boolean; data: any }>(
      `${this.apiUrl}/categories/${id}`,
      category
    );
  }

  deleteCategory(id: number): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(
      `${this.apiUrl}/categories/${id}`
    );
  }
}
