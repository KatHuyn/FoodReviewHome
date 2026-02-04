import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CategoryService } from '../../core/services/category.service';
import { Category } from '../../core/models/category.model';
import { LoadingComponent } from '../../shared/components/loading/loading.component';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [RouterLink, LoadingComponent],
  template: `
    <div class="categories-page">
      <div class="container">
        <div class="page-header">
          <h1>Danh mục món ăn</h1>
          <p>Khám phá các công thức theo từng danh mục</p>
        </div>

        @if (loading()) {
          <app-loading />
        } @else {
          <div class="categories-grid">
            @for (category of categories(); track category.id) {
              <a
                [routerLink]="['/posts']"
                [queryParams]="{ categoryId: category.id }"
                class="category-card card"
              >
                <div class="category-icon">
                  @if (category.iconUrl) {
                    <img [src]="category.iconUrl" [alt]="category.name" />
                  } @else {
                    <span class="material-icons">restaurant_menu</span>
                  }
                </div>
                <div class="category-info">
                  <h3>{{ category.name }}</h3>
                  @if (category.description) {
                    <p>{{ category.description }}</p>
                  }
                </div>
                <span class="material-icons arrow">chevron_right</span>
              </a>
            } @empty {
              <div class="empty-state">
                <span class="material-icons">category</span>
                <h3>Chưa có danh mục nào</h3>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .categories-page {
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

      .categories-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
        gap: 16px;
      }

      .category-card {
        display: flex;
        align-items: center;
        padding: 20px;
        transition: all 0.2s;

        &:hover {
          transform: translateX(8px);
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);

          .arrow {
            color: var(--primary-color);
          }
        }
      }

      .category-icon {
        width: 64px;
        height: 64px;
        border-radius: 12px;
        background: linear-gradient(135deg, var(--primary-color) 0%, #ff8c5a 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 16px;
        flex-shrink: 0;

        img {
          width: 36px;
          height: 36px;
          object-fit: contain;
        }

        .material-icons {
          font-size: 32px;
          color: white;
        }
      }

      .category-info {
        flex: 1;

        h3 {
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 4px;
        }

        p {
          font-size: 14px;
          color: var(--text-light);
          line-height: 1.4;
        }
      }

      .arrow {
        color: var(--text-light);
        transition: color 0.2s;
      }

      .empty-state {
        grid-column: 1 / -1;
        text-align: center;
        padding: 64px;
        background: white;
        border-radius: 12px;

        .material-icons {
          font-size: 64px;
          color: var(--text-light);
          margin-bottom: 16px;
        }
      }

      @media (max-width: 576px) {
        .categories-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class CategoriesComponent implements OnInit {
  private categoryService = inject(CategoryService);

  categories = signal<Category[]>([]);
  loading = signal(true);

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (response) => {
        if (response.success) {
          this.categories.set(response.data);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }
}
