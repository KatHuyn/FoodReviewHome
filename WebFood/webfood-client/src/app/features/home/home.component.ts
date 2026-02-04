import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PostService } from '../../core/services/post.service';
import { CategoryService } from '../../core/services/category.service';
import { Post } from '../../core/models/post.model';
import { Category } from '../../core/models/category.model';
import { PostCardComponent } from '../../shared/components/post-card/post-card.component';
import { LoadingComponent } from '../../shared/components/loading/loading.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, PostCardComponent, LoadingComponent],
  template: `
    <div class="home">
      <!-- Hero Section -->
      <section class="hero">
        <div class="container">
          <div class="hero-content">
            <h1>Khám phá thế giới ẩm thực</h1>
            <p>
              Chia sẻ và học hỏi những công thức nấu ăn tuyệt vời từ cộng đồng
              đam mê ẩm thực
            </p>
            <div class="hero-actions">
              <a routerLink="/posts" class="btn btn-primary btn-large">
                Khám phá ngay
              </a>
              <a routerLink="/register" class="btn btn-outline btn-large">
                Tham gia cộng đồng
              </a>
            </div>
          </div>
          <div class="hero-image">
            <img
              src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600"
              alt="Cooking"
            />
          </div>
        </div>
      </section>

      <!-- Categories Section -->
      <section class="categories-section">
        <div class="container">
          <div class="section-header">
            <h2>Danh mục phổ biến</h2>
            <a routerLink="/categories" class="view-all">Xem tất cả →</a>
          </div>

          @if (loadingCategories()) {
            <app-loading />
          } @else {
            <div class="categories-grid">
              @for (category of categories(); track category.id) {
                <a
                  [routerLink]="['/posts']"
                  [queryParams]="{ categoryId: category.id }"
                  class="category-card"
                >
                  <div class="category-icon">
                    @if (category.iconUrl) {
                      <img [src]="category.iconUrl" [alt]="category.name" />
                    } @else {
                      <span class="material-icons">restaurant_menu</span>
                    }
                  </div>
                  <span class="category-name">{{ category.name }}</span>
                </a>
              }
            </div>
          }
        </div>
      </section>

      <!-- Latest Posts Section -->
      <section class="posts-section">
        <div class="container">
          <div class="section-header">
            <h2>Công thức mới nhất</h2>
            <a routerLink="/posts" class="view-all">Xem tất cả →</a>
          </div>

          @if (loadingPosts()) {
            <app-loading />
          } @else {
            <div class="posts-grid">
              @for (post of latestPosts(); track post.id) {
                <app-post-card [post]="post" />
              }
            </div>
          }
        </div>
      </section>

      <!-- Features Section -->
      <section class="features-section">
        <div class="container">
          <h2>Tại sao chọn FoodReviewHome?</h2>
          <div class="features-grid">
            <div class="feature-card">
              <span class="material-icons feature-icon">restaurant_menu</span>
              <h3>Công thức đa dạng</h3>
              <p>Khám phá hàng ngàn công thức từ khắp nơi trên thế giới</p>
            </div>
            <div class="feature-card">
              <span class="material-icons feature-icon">groups</span>
              <h3>Cộng đồng sôi động</h3>
              <p>Kết nối với những người đam mê ẩm thực khác</p>
            </div>
            <div class="feature-card">
              <span class="material-icons feature-icon">bookmark</span>
              <h3>Lưu trữ yêu thích</h3>
              <p>Lưu lại những công thức yêu thích để nấu sau</p>
            </div>
            <div class="feature-card">
              <span class="material-icons feature-icon">share</span>
              <h3>Chia sẻ dễ dàng</h3>
              <p>Chia sẻ công thức của bạn với mọi người</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [
    `
      .hero {
        background: linear-gradient(
          135deg,
          var(--primary-color) 0%,
          #ff8c5a 100%
        );
        padding: 80px 0;
        color: white;

        .container {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 48px;
          align-items: center;
        }
      }

      .hero-content {
        h1 {
          font-size: 48px;
          font-weight: 700;
          margin-bottom: 16px;
          line-height: 1.2;
        }

        p {
          font-size: 18px;
          opacity: 0.9;
          margin-bottom: 32px;
        }
      }

      .hero-actions {
        display: flex;
        gap: 16px;

        .btn-large {
          padding: 16px 32px;
          font-size: 16px;
        }

        .btn-outline {
          border-color: white;
          color: white;

          &:hover {
            background: white;
            color: var(--primary-color);
          }
        }
      }

      .hero-image {
        img {
          width: 100%;
          border-radius: 16px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
        }
      }

      .section-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 32px;

        h2 {
          font-size: 28px;
          font-weight: 700;
        }

        .view-all {
          color: var(--primary-color);
          font-weight: 500;
          transition: opacity 0.2s;

          &:hover {
            opacity: 0.8;
          }
        }
      }

      .categories-section {
        padding: 64px 0;
      }

      .categories-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        gap: 16px;
      }

      .category-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 24px 16px;
        background: white;
        border-radius: 12px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
        transition: all 0.2s;

        &:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
        }

        .category-icon {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background: var(--bg-color);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 12px;

          img {
            width: 40px;
            height: 40px;
            object-fit: contain;
          }

          .material-icons {
            font-size: 32px;
            color: var(--primary-color);
          }
        }

        .category-name {
          font-weight: 500;
          text-align: center;
        }
      }

      .posts-section {
        padding: 64px 0;
        background: var(--bg-color);
      }

      .posts-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 24px;
      }

      .features-section {
        padding: 80px 0;
        text-align: center;

        h2 {
          font-size: 32px;
          font-weight: 700;
          margin-bottom: 48px;
        }
      }

      .features-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 32px;
      }

      .feature-card {
        padding: 32px 24px;

        .feature-icon {
          font-size: 48px;
          color: var(--primary-color);
          margin-bottom: 16px;
        }

        h3 {
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 8px;
        }

        p {
          color: var(--text-light);
          font-size: 14px;
        }
      }

      @media (max-width: 992px) {
        .hero .container {
          grid-template-columns: 1fr;
          text-align: center;
        }

        .hero-content h1 {
          font-size: 36px;
        }

        .hero-actions {
          justify-content: center;
        }

        .hero-image {
          display: none;
        }

        .features-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }

      @media (max-width: 576px) {
        .hero-content h1 {
          font-size: 28px;
        }

        .hero-actions {
          flex-direction: column;
        }

        .features-grid {
          grid-template-columns: 1fr;
        }

        .posts-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class HomeComponent implements OnInit {
  private postService = inject(PostService);
  private categoryService = inject(CategoryService);

  latestPosts = signal<Post[]>([]);
  categories = signal<Category[]>([]);
  loadingPosts = signal(true);
  loadingCategories = signal(true);

  ngOnInit(): void {
    this.loadLatestPosts();
    this.loadCategories();
  }

  loadLatestPosts(): void {
    this.postService.getPosts({ pageSize: 6 }).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.latestPosts.set(response.data.items);
        }
        this.loadingPosts.set(false);
      },
      error: () => {
        this.loadingPosts.set(false);
      },
    });
  }

  loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (response) => {
        if (response.success) {
          this.categories.set(response.data.slice(0, 8));
        }
        this.loadingCategories.set(false);
      },
      error: () => {
        this.loadingCategories.set(false);
      },
    });
  }
}
