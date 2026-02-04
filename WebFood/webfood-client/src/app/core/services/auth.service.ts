import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  User,
  LoginRequest,
  RegisterRequest,
  AuthResponse,
} from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/users`;
  private tokenKey = 'webfood_token';
  private userKey = 'webfood_user';

  private currentUserSignal = signal<User | null>(this.getStoredUser());

  currentUser = this.currentUserSignal.asReadonly();
  isLoggedIn = computed(() => !!this.currentUserSignal());
  isAdmin = computed(() => this.currentUserSignal()?.role === 'Admin');

  constructor(private http: HttpClient, private router: Router) { }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/login`, credentials)
      .pipe(
        tap((response) => {
          if (response.success && response.data) {
            // Token is inside response.data
            const authData = response.data as any;
            if (authData.token) {
              this.setToken(authData.token);
              // Create user object from auth response data
              const user: User = {
                id: authData.id,
                username: authData.username,
                email: authData.email,
                avatar: authData.avatar,
                role: authData.roleName
              };
              this.setUser(user);
            }
          }
        })
      );
  }

  register(userData: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, userData);
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.currentUserSignal.set(null);
    this.router.navigate(['/']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  private setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  private setUser(user: User): void {
    localStorage.setItem(this.userKey, JSON.stringify(user));
    this.currentUserSignal.set(user);
  }

  // Cập nhật thông tin user sau khi chỉnh sửa profile
  updateUser(updates: Partial<User>): void {
    const currentUser = this.currentUserSignal();
    if (currentUser) {
      const updatedUser = { ...currentUser, ...updates };
      this.setUser(updatedUser);
    }
  }

  private getStoredUser(): User | null {
    const userJson = localStorage.getItem(this.userKey);
    return userJson ? JSON.parse(userJson) : null;
  }

  getCurrentUserId(): number | null {
    const user = this.currentUserSignal();
    return user ? user.id : null;
  }

  refreshUser(): Observable<any> {
    const userId = this.getCurrentUserId();
    if (!userId) return of(null);

    return this.http.get<any>(`${this.apiUrl}/${userId}`).pipe(
      tap((response) => {
        if (response.success && response.data) {
          this.setUser(response.data);
        }
      }),
      catchError(() => of(null))
    );
  }
}
