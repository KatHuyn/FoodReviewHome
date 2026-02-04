import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PostService } from '../../../core/services/post.service';
import { CategoryService } from '../../../core/services/category.service';
import { Post } from '../../../core/models/post.model';
import { Category } from '../../../core/models/category.model';
import { PostCardComponent } from '../../../shared/components/post-card/post-card.component';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

@Component({
  selector: 'app-post-list',
  standalone: true,
  imports: [FormsModule, PostCardComponent, LoadingComponent],
  template: `
    <div class="post-list-page">
      <div class="container">
        <div class="page-header">
          <h1>Công thức nấu ăn</h1>
          <p>Khám phá những công thức tuyệt vời từ cộng đồng</p>
        </div>

        <div class="content-wrapper">
          <!-- Sidebar Filters -->
          <aside class="sidebar">
            <div class="filter-section">
              <h3>Tìm kiếm</h3>
              <input
                type="text"
                [(ngModel)]="searchQuery"
                (keyup.enter)="search()"
                placeholder="Tìm công thức..."
              />
            </div>

            <div class="filter-section">
              <h3>Danh mục</h3>
              <div class="category-list">
                <button
                  class="category-btn"
                  [class.active]="!selectedCategory()"
                  (click)="selectCategory(null)"
                >
                  Tất cả
                </button>
                @for (cat of categories(); track cat.id) {
                  <button
                    class="category-btn"
                    [class.active]="selectedCategory() === cat.id"
                    (click)="selectCategory(cat.id)"
                  >
                    {{ cat.name }}
                  </button>
                }
              </div>
            </div>

            <div class="filter-section">
              <h3>Độ khó</h3>
              <div class="difficulty-list">
                <label class="checkbox-label">
                  <input
                    type="radio"
                    name="difficulty"
                    value=""
                    [(ngModel)]="selectedDifficulty"
                    (change)="applyFilters()"
                  />
                  Tất cả
                </label>
                <label class="checkbox-label">
                  <input
                    type="radio"
                    name="difficulty"
                    value="easy"
                    [(ngModel)]="selectedDifficulty"
                    (change)="applyFilters()"
                  />
                  Dễ
                </label>
                <label class="checkbox-label">
                  <input
                    type="radio"
                    name="difficulty"
                    value="medium"
                    [(ngModel)]="selectedDifficulty"
                    (change)="applyFilters()"
                  />
                  Trung bình
                </label>
                <label class="checkbox-label">
                  <input
                    type="radio"
                    name="difficulty"
                    value="hard"
                    [(ngModel)]="selectedDifficulty"
                    (change)="applyFilters()"
                  />
                  Khó
                </label>
              </div>
            </div>
          </aside>

          <!-- Main Content -->
          <main class="main-content">
            @if (loading()) {
              <app-loading />
            } @else {
              @if (posts().length === 0) {
                <div class="empty-state">
                  <span class="material-icons">restaurant</span>
                  <h3>Không tìm thấy công thức</h3>
                  <p>Thử thay đổi bộ lọc hoặc tìm kiếm khác</p>
                </div>
              } @else {
                <div class="posts-grid">
                  @for (post of posts(); track post.id) {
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
                      @if (loadingMore()) {
                        Đang tải...
                      } @else {
                        Xem thêm
                      }
                    </button>
                  </div>
                }
              }
            }
          </main>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .post-list-page {
        padding: 32px 0;
      }

      .page-header {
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

      .content-wrapper {
        display: grid;
        grid-template-columns: 280px 1fr;
        gap: 32px;
      }

      .sidebar {
        position: sticky;
        top: 90px;
        height: fit-content;
      }

      .filter-section {
        background: white;
        padding: 20px;
        border-radius: 12px;
        margin-bottom: 16px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

        h3 {
          font-size: 14px;
          font-weight: 600;
          text-transform: uppercase;
          color: var(--text-light);
          margin-bottom: 12px;
        }

        input[type='text'] {
          width: 100%;
          padding: 10px 14px;
          border: 1px solid var(--border-color);
          border-radius: 8px;

          &:focus {
            outline: none;
            border-color: var(--primary-color);
          }
        }
      }

      .category-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .category-btn {
        text-align: left;
        padding: 10px 12px;
        border-radius: 8px;
        font-size: 14px;
        color: var(--text-color);
        transition: all 0.2s;

        &:hover {
          background: var(--bg-color);
        }

        &.active {
          background: var(--primary-color);
          color: white;
        }
      }

      .difficulty-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .checkbox-label {
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
        font-size: 14px;

        input {
          cursor: pointer;
        }
      }

      .posts-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 24px;
      }

      .empty-state {
        text-align: center;
        padding: 64px 32px;
        background: white;
        border-radius: 12px;

        .material-icons {
          font-size: 64px;
          color: var(--text-light);
          margin-bottom: 16px;
        }

        h3 {
          font-size: 20px;
          margin-bottom: 8px;
        }

        p {
          color: var(--text-light);
        }
      }

      .load-more {
        text-align: center;
        margin-top: 32px;
      }

      @media (max-width: 992px) {
        .content-wrapper {
          grid-template-columns: 1fr;
        }

        .sidebar {
          position: static;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;

          .filter-section {
            margin-bottom: 0;
          }
        }
      }
    `,
  ],
})
export class PostListComponent implements OnInit {
  private postService = inject(PostService);
  private categoryService = inject(CategoryService);
  private route = inject(ActivatedRoute);

  posts = signal<Post[]>([]);
  categories = signal<Category[]>([]);
  loading = signal(true);
  loadingMore = signal(false);
  hasMore = signal(true);

  searchQuery = '';
  selectedCategory = signal<number | null>(null);
  selectedDifficulty = '';
  currentPage = 1;
  pageSize = 12;

  ngOnInit(): void {
    this.loadCategories();

    this.route.queryParams.subscribe((params) => {
      if (params['categoryId']) {
        this.selectedCategory.set(Number(params['categoryId']));
      }
      if (params['search']) {
        this.searchQuery = params['search'];
      }
      this.loadPosts();
    });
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

  loadPosts(): void {
    this.loading.set(true);
    this.currentPage = 1;

    this.postService
      .searchPosts({
        keyword: this.searchQuery || undefined,
        categoryId: this.selectedCategory() || undefined,
        difficulty: this.selectedDifficulty || undefined,
        page: this.currentPage,
        pageSize: this.pageSize,
      })
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.posts.set(response.data.items || []);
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
        keyword: this.searchQuery || undefined,
        categoryId: this.selectedCategory() || undefined,
        difficulty: this.selectedDifficulty || undefined,
        page: this.currentPage,
        pageSize: this.pageSize,
      })
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.posts.update((posts) => [...posts, ...(response.data.items || [])]);
            this.hasMore.set((response.data.items?.length || 0) >= this.pageSize);
          }
          this.loadingMore.set(false);
        },
        error: () => {
          this.loadingMore.set(false);
        },
      });
  }

  search(): void {
    this.loadPosts();
  }

  selectCategory(categoryId: number | null): void {
    this.selectedCategory.set(categoryId);
    this.loadPosts();
  }

  applyFilters(): void {
    this.loadPosts();
  }
}
