import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-container">
        <div class="auth-header">
          <h1>Đăng ký</h1>
          <p>Tham gia cộng đồng yêu ẩm thực</p>
        </div>

        <form (ngSubmit)="onSubmit()" class="auth-form">
          <div class="form-group">
            <label for="username">Tên người dùng</label>
            <input
              type="text"
              id="username"
              [(ngModel)]="username"
              name="username"
              placeholder="Nhập tên người dùng"
              required
            />
          </div>

          <div class="form-group">
            <label for="email">Email</label>
            <input
              type="email"
              id="email"
              [(ngModel)]="email"
              name="email"
              placeholder="Nhập email của bạn"
              required
            />
          </div>

          <div class="form-group">
            <label for="password">Mật khẩu</label>
            <input
              type="password"
              id="password"
              [(ngModel)]="password"
              name="password"
              placeholder="Tạo mật khẩu"
              required
            />
          </div>

          <div class="form-group">
            <label for="confirmPassword">Xác nhận mật khẩu</label>
            <input
              type="password"
              id="confirmPassword"
              [(ngModel)]="confirmPassword"
              name="confirmPassword"
              placeholder="Nhập lại mật khẩu"
              required
            />
          </div>

          <div class="form-group">
            <label for="bio">Giới thiệu (tùy chọn)</label>
            <textarea
              id="bio"
              [(ngModel)]="bio"
              name="bio"
              placeholder="Giới thiệu về bạn..."
              rows="3"
            ></textarea>
          </div>

          <button
            type="submit"
            class="btn btn-primary btn-full"
            [disabled]="loading()"
          >
            @if (loading()) {
              <span class="spinner-small"></span>
              Đang đăng ký...
            } @else {
              Đăng ký
            }
          </button>
        </form>

        <p class="auth-footer">
          Đã có tài khoản?
          <a routerLink="/login">Đăng nhập</a>
        </p>
      </div>
    </div>
  `,
  styles: [
    `
      .auth-page {
        min-height: calc(100vh - 70px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 32px 16px;
        background: var(--bg-color);
      }

      .auth-container {
        width: 100%;
        max-width: 450px;
        background: white;
        padding: 40px;
        border-radius: 16px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
      }

      .auth-header {
        text-align: center;
        margin-bottom: 32px;

        h1 {
          font-size: 28px;
          font-weight: 700;
          margin-bottom: 8px;
        }

        p {
          color: var(--text-light);
        }
      }

      .auth-form {
        .form-group {
          margin-bottom: 20px;
        }

        .btn-full {
          width: 100%;
          padding: 14px;
          font-size: 16px;
        }
      }

      .auth-footer {
        text-align: center;
        margin-top: 24px;
        color: var(--text-light);

        a {
          color: var(--primary-color);
          font-weight: 500;

          &:hover {
            text-decoration: underline;
          }
        }
      }

      .spinner-small {
        width: 16px;
        height: 16px;
        border: 2px solid rgba(255, 255, 255, 0.3);
        border-top-color: white;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
        display: inline-block;
        margin-right: 8px;
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
    `,
  ],
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  private toastService = inject(ToastService);

  username = '';
  email = '';
  password = '';
  confirmPassword = '';
  bio = '';
  loading = signal(false);

  onSubmit(): void {
    if (!this.username || !this.email || !this.password) {
      this.toastService.warning('Vui lòng điền đầy đủ thông tin');
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.toastService.error('Mật khẩu xác nhận không khớp');
      return;
    }

    if (this.password.length < 6) {
      this.toastService.warning('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }

    this.loading.set(true);

    this.authService
      .register({
        username: this.username,
        email: this.email,
        password: this.password,
        bio: this.bio || undefined,
      })
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.toastService.success('Đăng ký thành công! Vui lòng đăng nhập.');
            this.router.navigate(['/login']);
          } else {
            this.toastService.error(response.message || 'Đăng ký thất bại');
          }
          this.loading.set(false);
        },
        error: (error) => {
          this.toastService.error(error.error?.message || 'Đăng ký thất bại');
          this.loading.set(false);
        },
      });
  }
}
