import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-container">
        <div class="auth-header">
          <h1>Đăng nhập</h1>
          <p>Chào mừng bạn quay trở lại!</p>
        </div>

        <form (ngSubmit)="onSubmit()" class="auth-form">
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
              placeholder="Nhập mật khẩu"
              required
            />
          </div>

          <button
            type="submit"
            class="btn btn-primary btn-full"
            [disabled]="loading()"
          >
            @if (loading()) {
              <span class="spinner-small"></span>
              Đang đăng nhập...
            } @else {
              Đăng nhập
            }
          </button>
        </form>

        <p class="auth-footer">
          Chưa có tài khoản?
          <a routerLink="/register">Đăng ký ngay</a>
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
        max-width: 400px;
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
export class LoginComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toastService = inject(ToastService);

  email = '';
  password = '';
  loading = signal(false);
  private returnUrl = '/';

  ngOnInit(): void {
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
  }

  onSubmit(): void {
    if (!this.email || !this.password) {
      this.toastService.warning('Vui lòng nhập email và mật khẩu');
      return;
    }

    this.loading.set(true);
    console.log('Attempting login with:', { email: this.email, password: this.password });

    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: (response) => {
        console.log('Login response:', response);
        if (response.success) {
          this.toastService.success('Đăng nhập thành công!');
          this.router.navigateByUrl(this.returnUrl);
        } else {
          this.toastService.error(response.message || 'Đăng nhập thất bại');
        }
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Login error:', error);
        this.toastService.error(error.error?.message || 'Đăng nhập thất bại');
        this.loading.set(false);
      },
    });
  }
}
