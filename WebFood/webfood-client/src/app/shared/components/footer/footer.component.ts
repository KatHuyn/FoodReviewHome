import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="footer">
      <div class="container">
        <div class="footer-content">
          <div class="footer-brand">
            <a routerLink="/" class="logo">
              <span class="logo-icon">🍳</span>
              <span class="logo-text">FoodReviewHome</span>
            </a>
            <p class="tagline">
              Khám phá và chia sẻ những công thức nấu ăn tuyệt vời
            </p>
          </div>

          <div class="footer-links">
            <div class="link-group">
              <h4>Khám phá</h4>
              <a routerLink="/posts">Công thức mới</a>
              <a routerLink="/categories">Danh mục</a>
              <a routerLink="/search">Tìm kiếm</a>
            </div>

            <div class="link-group">
              <h4>Cộng đồng</h4>
              <a href="#">Về chúng tôi</a>
              <a href="#">Liên hệ</a>
              <a href="#">Hỗ trợ</a>
            </div>

            <div class="link-group">
              <h4>Pháp lý</h4>
              <a href="#">Điều khoản sử dụng</a>
              <a href="#">Chính sách bảo mật</a>
            </div>
          </div>
        </div>

        <div class="footer-bottom">
          <p>&copy; 2024 FoodReviewHome. Tất cả quyền được bảo lưu.</p>
        </div>
      </div>
    </footer>
  `,
  styles: [
    `
      .footer {
        background: var(--text-color);
        color: white;
        padding: 48px 0 24px;
        margin-top: 64px;
      }

      .footer-content {
        display: grid;
        grid-template-columns: 1fr 2fr;
        gap: 48px;
        margin-bottom: 32px;
      }

      .footer-brand {
        .logo {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 24px;
          font-weight: 700;
          color: white;
          margin-bottom: 12px;
        }

        .logo-icon {
          font-size: 28px;
        }

        .tagline {
          color: rgba(255, 255, 255, 0.7);
          font-size: 14px;
        }
      }

      .footer-links {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 32px;

        .link-group {
          h4 {
            font-size: 14px;
            font-weight: 600;
            margin-bottom: 16px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }

          a {
            display: block;
            color: rgba(255, 255, 255, 0.7);
            font-size: 14px;
            margin-bottom: 8px;
            transition: color 0.2s;

            &:hover {
              color: white;
            }
          }
        }
      }

      .footer-bottom {
        border-top: 1px solid rgba(255, 255, 255, 0.1);
        padding-top: 24px;
        text-align: center;

        p {
          color: rgba(255, 255, 255, 0.5);
          font-size: 14px;
        }
      }

      @media (max-width: 768px) {
        .footer-content {
          grid-template-columns: 1fr;
          gap: 32px;
        }

        .footer-links {
          grid-template-columns: repeat(2, 1fr);
        }
      }

      @media (max-width: 480px) {
        .footer-links {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class FooterComponent {}
