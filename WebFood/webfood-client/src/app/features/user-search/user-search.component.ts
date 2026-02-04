import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface UserSearchResult {
    id: number;
    username: string;
    avatar?: string;
}

@Component({
    selector: 'app-user-search',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    template: `
    <div class="user-search-page">
      <div class="container">
        <div class="search-header">
          <h1>Tìm kiếm người dùng</h1>
          <p>Tìm kiếm người dùng theo tên</p>
        </div>

        <div class="search-box card">
          <div class="search-input">
            <span class="material-icons">search</span>
            <input
              type="text"
              [(ngModel)]="searchQuery"
              placeholder="Nhập tên người dùng..."
              (keyup.enter)="search()"
            />
          </div>
          <button class="btn btn-primary" (click)="search()">
            <span class="material-icons">search</span>
            Tìm kiếm
          </button>
        </div>

        @if (loading()) {
          <div class="loading">Đang tìm kiếm...</div>
        } @else if (hasSearched() && results().length === 0) {
          <div class="empty-state card">
            <span class="material-icons">person_search</span>
            <h3>Không tìm thấy người dùng</h3>
            <p>Thử tìm kiếm với từ khóa khác</p>
          </div>
        } @else if (results().length > 0) {
          <div class="results">
            <h2>Kết quả ({{ results().length }})</h2>
            <div class="users-grid">
              @for (user of results(); track user.id) {
                <a [routerLink]="['/profile', user.id]" class="user-card card">
                  @if (user.avatar) {
                    <img [src]="user.avatar" [alt]="user.username" class="avatar" />
                  } @else {
                    <span class="material-icons avatar-placeholder">account_circle</span>
                  }
                  <div class="user-info">
                    <h3>{{ user.username }}</h3>
                  </div>
                </a>
              }
            </div>
          </div>
        }
      </div>
    </div>
  `,
    styles: [`
    .user-search-page {
      padding: 32px 0;
      min-height: calc(100vh - 70px);
    }

    .search-header {
      text-align: center;
      margin-bottom: 32px;

      h1 {
        font-size: 32px;
        font-weight: 700;
        margin-bottom: 8px;
      }

      p {
        color: var(--text-light);
      }
    }

    .search-box {
      display: flex;
      gap: 12px;
      padding: 16px;
      margin-bottom: 32px;
    }

    .search-input {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      background: var(--bg-color);
      border-radius: 12px;

      .material-icons {
        color: var(--text-light);
        font-size: 24px;
      }

      input {
        flex: 1;
        border: none;
        background: none;
        font-size: 16px;
        outline: none;
      }
    }

    .loading, .empty-state {
      text-align: center;
      padding: 60px 20px;
    }

    .empty-state {
      .material-icons {
        font-size: 64px;
        color: var(--text-light);
        margin-bottom: 16px;
      }

      h3 {
        margin-bottom: 8px;
      }

      p {
        color: var(--text-light);
      }
    }

    .results {
      h2 {
        font-size: 24px;
        font-weight: 600;
        margin-bottom: 24px;
      }
    }

    .users-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 20px;
    }

    .user-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
      text-decoration: none;
      color: inherit;
      transition: all 0.2s;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }

      .avatar, .avatar-placeholder {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        object-fit: cover;
      }

      .avatar-placeholder {
        font-size: 60px;
        color: var(--text-light);
      }

      .user-info {
        flex: 1;

        h3 {
          font-size: 18px;
          font-weight: 600;
          margin: 0;
        }
      }
    }
  `],
})
export class UserSearchComponent {
    private http = inject(HttpClient);

    searchQuery = '';
    results = signal<UserSearchResult[]>([]);
    loading = signal(false);
    hasSearched = signal(false);

    search(): void {
        if (!this.searchQuery.trim()) return;

        this.loading.set(true);
        this.hasSearched.set(true);

        this.http
            .get<{ success: boolean; data: UserSearchResult[] }>(
                `${environment.apiUrl}/users/search?q=${encodeURIComponent(this.searchQuery)}`
            )
            .subscribe({
                next: (response) => {
                    if (response.success) {
                        this.results.set(response.data);
                    }
                    this.loading.set(false);
                },
                error: () => {
                    this.loading.set(false);
                    this.results.set([]);
                },
            });
    }
}
