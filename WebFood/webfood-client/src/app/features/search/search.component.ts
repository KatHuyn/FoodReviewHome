import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PostService } from '../../core/services/post.service';
import { CategoryService } from '../../core/services/category.service';
import { Post } from '../../core/models/post.model';
import { Category } from '../../core/models/category.model';
import { PostCardComponent } from '../../shared/components/post-card/post-card.component';
import { LoadingComponent } from '../../shared/components/loading/loading.component';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [FormsModule, PostCardComponent, LoadingComponent],
  template: `
    <div class="search-page">
      <div class="container">
        <div class="search-header">
          <h1>Tìm kiếm công thức</h1>
          <p>Tìm kiếm theo từ khóa, nguyên liệu, độ khó...</p>
        </div>

        <!-- Search Form -->
        <div class="search-form card">
          <div class="search-main">
            <span class="material-icons">search</span>
            <input
              type="text"
              [(ngModel)]="keyword"
              placeholder="Tìm kiếm theo tên món ăn..."
              (keyup.enter)="search()"
            />
          </div>

          <div class="advanced-filters" [class.show]="showAdvanced">
            <div class="filter-row">
              <div class="filter-group">
                <label>Nguyên liệu</label>
                <input
                  type="text"
                  [(ngModel)]="ingredient"
                  placeholder="VD: thịt bò, cà chua..."
                />
              </div>

              <div class="filter-group">
                <label>Danh mục</label>
                <select [(ngModel)]="categoryId">
                  <option [value]="null">Tất cả</option>
                  @for (cat of categories(); track cat.id) {
                    <option [value]="cat.id">{{ cat.name }}</option>
                  }
                </select>
              </div>
            </div>

            <div class="filter-row">
              <div class="filter-group">
                <label>Độ khó</label>
                <select [(ngModel)]="difficulty">
                  <option value="">Tất cả</option>
                  <option value="easy">Dễ</option>
                  <option value="medium">Trung bình</option>
                  <option value="hard">Khó</option>
                </select>
              </div>

              <div class="filter-group">
                <label>Thời gian nấu tối đa (phút)</label>
                <input
                  type="number"
                  [(ngModel)]="maxCookingTime"
                  placeholder="60"
                  min="1"
                />
              </div>
            </div>
          </div>

          <div class="search-actions">
            <button
              type="button"
              class="btn btn-text"
              (click)="showAdvanced = !showAdvanced"
            >
              {{ showAdvanced ? 'Ẩn bộ lọc' : 'Hiện bộ lọc nâng cao' }}
              <span class="material-icons">
                {{ showAdvanced ? 'expand_less' : 'expand_more' }}
              </span>
            </button>
            <div class="action-buttons">
              <button type="button" class="btn btn-outline" (click)="clearFilters()">
                Xóa bộ lọc
              </button>
              <button type="button" class="btn btn-primary" (click)="search()">
                <span class="material-icons">search</span>
                Tìm kiếm
              </button>
            </div>
          </div>
        </div>

        <!-- Results -->
        <div class="search-results">
          @if (loading()) {
            <app-loading />
          } @else if (hasSearched()) {
            <div class="results-header">
              <h2>Kết quả tìm kiếm</h2>
              <span class="result-count">{{ totalResults() }} kết quả</span>
            </div>

            @if (results().length === 0) {
              <div class="empty-state">
                <span class="material-icons">search_off</span>
                <h3>Không tìm thấy kết quả</h3>
                <p>Thử thay đổi từ khóa hoặc bộ lọc</p>
              </div>
            } @else {
              <div class="results-grid">
                @for (post of results(); track post.id) {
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
          } @else {
            <div class="search-tips">
              <h3>Gợi ý tìm kiếm</h3>
              <ul>
                <li>Tìm theo tên món: "phở bò", "bánh mì", "gà rán"</li>
                <li>Tìm theo nguyên liệu: "thịt heo", "tôm", "rau cải"</li>
                <li>Sử dụng bộ lọc để thu hẹp kết quả</li>
              </ul>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .search-page {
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

      .search-form {
        padding: 24px;
        margin-bottom: 32px;
      }

      .search-main {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 16px;
        background: var(--bg-color);
        border-radius: 12px;
        margin-bottom: 16px;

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

      .advanced-filters {
        display: none;
        padding: 16px 0;
        border-top: 1px solid var(--border-color);
        margin-top: 16px;

        &.show {
          display: block;
        }
      }

      .filter-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 16px;
        margin-bottom: 16px;
      }

      .filter-group {
        label {
          display: block;
          font-size: 13px;
          font-weight: 500;
          margin-bottom: 6px;
          color: var(--text-light);
        }

        input,
        select {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid var(--border-color);
          border-radius: 8px;
          font-size: 14px;

          &:focus {
            outline: none;
            border-color: var(--primary-color);
          }
        }
      }

      .search-actions {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-top: 16px;
        border-top: 1px solid var(--border-color);
      }

      .btn-text {
        display: flex;
        align-items: center;
        gap: 4px;
        color: var(--text-light);
        font-size: 14px;

        &:hover {
          color: var(--primary-color);
        }
      }

      .action-buttons {
        display: flex;
        gap: 12px;
      }

      .results-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 24px;

        h2 {
          font-size: 24px;
          font-weight: 600;
        }

        .result-count {
          color: var(--text-light);
        }
      }

      .results-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 24px;
      }

      .empty-state {
        text-align: center;
        padding: 64px;
        background: white;
        border-radius: 12px;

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

      .search-tips {
        background: white;
        padding: 32px;
        border-radius: 12px;
        max-width: 500px;
        margin: 0 auto;

        h3 {
          margin-bottom: 16px;
          font-size: 18px;
        }

        ul {
          list-style: none;

          li {
            padding: 8px 0;
            padding-left: 24px;
            position: relative;
            color: var(--text-light);

            &::before {
              content: '💡';
              position: absolute;
              left: 0;
            }
          }
        }
      }

      .load-more {
        text-align: center;
        margin-top: 32px;
      }

      @media (max-width: 576px) {
        .filter-row {
          grid-template-columns: 1fr;
        }

        .search-actions {
          flex-direction: column;
          gap: 16px;
        }

        .action-buttons {
          width: 100%;
          justify-content: stretch;

          .btn {
            flex: 1;
          }
        }
      }
    `,
  ],
})
export class SearchComponent {
  private postService = inject(PostService);
  private categoryService = inject(CategoryService);
  private router = inject(Router);

  categories = signal<Category[]>([]);
  results = signal<Post[]>([]);
  loading = signal(false);
  loadingMore = signal(false);
  hasSearched = signal(false);
  hasMore = signal(false);
  totalResults = signal(0);

  // Search params
  keyword = '';
  ingredient = '';
  categoryId: number | null = null;
  difficulty = '';
  maxCookingTime: number | null = null;
  showAdvanced = false;

  currentPage = 1;
  pageSize = 12;

  constructor() {
    this.loadCategories();
  }

  loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (response) => {
        if (response.success) {
          this.categories.set(response.data);
        }
      },
    });
  }

  search(): void {
    this.loading.set(true);
    this.hasSearched.set(true);
    this.currentPage = 1;

    this.postService
      .searchPosts({
        keyword: this.keyword || undefined,
        ingredient: this.ingredient || undefined,
        categoryId: this.categoryId || undefined,
        difficulty: this.difficulty || undefined,
        maxCookingTime: this.maxCookingTime || undefined,
        page: this.currentPage,
        pageSize: this.pageSize,
      })
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.results.set(response.data.items || []);
            this.totalResults.set(response.data.totalCount || 0);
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

    this.postService
      .searchPosts({
        keyword: this.keyword || undefined,
        ingredient: this.ingredient || undefined,
        categoryId: this.categoryId || undefined,
        difficulty: this.difficulty || undefined,
        maxCookingTime: this.maxCookingTime || undefined,
        page: this.currentPage,
        pageSize: this.pageSize,
      })
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.results.update((r) => [...r, ...(response.data.items || [])]);
            this.hasMore.set((response.data.items?.length || 0) >= this.pageSize);
          }
          this.loadingMore.set(false);
        },
        error: () => {
          this.loadingMore.set(false);
        },
      });
  }

  clearFilters(): void {
    this.keyword = '';
    this.ingredient = '';
    this.categoryId = null;
    this.difficulty = '';
    this.maxCookingTime = null;
  }
}
