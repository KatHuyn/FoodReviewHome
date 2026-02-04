import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavoriteService } from '../../core/services/favorite.service';
import { Post } from '../../core/models/post.model';
import { PostCardComponent } from '../../shared/components/post-card/post-card.component';
import { LoadingComponent } from '../../shared/components/loading/loading.component';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [RouterLink, PostCardComponent, LoadingComponent],
  template: `
    <div class="favorites-page">
      <div class="container">
        <div class="page-header">
          <h1>
            <span class="material-icons">favorite</span>
            Công thức yêu thích
          </h1>
          <p>Những công thức bạn đã lưu để xem sau</p>
        </div>

        @if (loading()) {
          <app-loading />
        } @else if (favorites().length === 0) {
          <div class="empty-state">
            <span class="material-icons">bookmark_border</span>
            <h3>Chưa có công thức yêu thích</h3>
            <p>Khám phá và lưu những công thức bạn thích!</p>
            <a routerLink="/posts" class="btn btn-primary">Khám phá công thức</a>
          </div>
        } @else {
          <div class="favorites-grid">
            @for (post of favorites(); track post.id) {
              <app-post-card [post]="post" />
            }
          </div>

          @if (hasMore()) {
            <div class="load-more">
              <button
                class="btn btn-outline"
                (click)="loadMore()"
                [disabled]="loadingMore()"
              >
                {{ loadingMore() ? 'Đang tải...' : 'Xem thêm' }}
              </button>
            </div>
          }
        }
      </div>
    </div>
  `,
  styles: [
    `
      .favorites-page {
        padding: 32px 0;
        min-height: calc(100vh - 70px);
      }

      .page-header {
        margin-bottom: 32px;

        h1 {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 32px;
          font-weight: 700;
          margin-bottom: 8px;

          .material-icons {
            color: var(--error-color);
          }
        }

        p {
          color: var(--text-light);
        }
      }

      .favorites-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 24px;
      }

      .empty-state {
        text-align: center;
        padding: 80px 32px;
        background: white;
        border-radius: 16px;
        max-width: 500px;
        margin: 0 auto;

        .material-icons {
          font-size: 80px;
          color: var(--text-light);
          margin-bottom: 24px;
        }

        h3 {
          font-size: 24px;
          margin-bottom: 8px;
        }

        p {
          color: var(--text-light);
          margin-bottom: 24px;
        }
      }

      .load-more {
        text-align: center;
        margin-top: 32px;
      }
    `,
  ],
})
export class FavoritesComponent implements OnInit {
  private favoriteService = inject(FavoriteService);

  favorites = signal<Post[]>([]);
  loading = signal(true);
  loadingMore = signal(false);
  hasMore = signal(false);

  currentPage = 1;
  pageSize = 12;

  ngOnInit(): void {
    this.loadFavorites();
  }

  loadFavorites(): void {
    this.favoriteService.getFavorites(this.currentPage, this.pageSize).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.favorites.set(response.data.items || []);
          this.hasMore.set((response.data.items?.length || 0) >= this.pageSize);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  loadMore(): void {
    this.loadingMore.set(true);
    this.currentPage++;

    this.favoriteService.getFavorites(this.currentPage, this.pageSize).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.favorites.update((f) => [...f, ...(response.data.items || [])]);
          this.hasMore.set((response.data.items?.length || 0) >= this.pageSize);
        }
        this.loadingMore.set(false);
      },
      error: () => {
        this.loadingMore.set(false);
      },
    });
  }
}
