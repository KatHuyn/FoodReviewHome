import { Component, OnInit, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { AdminService, AdminStats } from '../../core/services/admin.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="admin-layout">
      <aside class="sidebar">
        <div class="sidebar-header">
          <span class="logo-icon">🍳</span>
          <span class="logo-text">Admin Panel</span>
        </div>
        
        <nav class="sidebar-nav">
          <a routerLink="/admin" class="nav-item" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
            <span class="material-icons">dashboard</span>
            <span>Dashboard</span>
          </a>
          <a routerLink="/admin/users" class="nav-item" routerLinkActive="active">
            <span class="material-icons">people</span>
            <span>Quản lý Users</span>
          </a>
          <a routerLink="/admin/posts" class="nav-item" routerLinkActive="active">
            <span class="material-icons">article</span>
            <span>Quản lý Posts</span>
          </a>
          <a routerLink="/admin/categories" class="nav-item" routerLinkActive="active">
            <span class="material-icons">category</span>
            <span>Quản lý Danh mục</span>
          </a>
          <a routerLink="/admin/comments" class="nav-item" routerLinkActive="active">
            <span class="material-icons">comment</span>
            <span>Quản lý Comments</span>
          </a>
          <a routerLink="/admin/reports" class="nav-item" routerLinkActive="active">
            <span class="material-icons">report_problem</span>
            <span>Quản lý Báo cáo</span>
          </a>
        </nav>

        <div class="sidebar-footer">
          <a routerLink="/" class="nav-item">
            <span class="material-icons">home</span>
            <span>Về trang chủ</span>
          </a>
          <button class="nav-item logout-btn" (click)="logout()">
            <span class="material-icons">logout</span>
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      <main class="main-content">
        <header class="admin-header">
          <h1>{{ pageTitle }}</h1>
          <div class="user-info">
            <span class="material-icons">admin_panel_settings</span>
            <span>{{ authService.currentUser()?.username }}</span>
          </div>
        </header>
        
        <div class="content-area">
          <router-outlet></router-outlet>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .admin-layout {
      display: flex;
      min-height: 100vh;
      background: #f5f5f5;
    }

    .sidebar {
      width: 260px;
      background: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%);
      color: white;
      display: flex;
      flex-direction: column;
      position: fixed;
      height: 100vh;
      z-index: 100;
    }

    .sidebar-header {
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 12px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .logo-icon {
      font-size: 32px;
    }

    .logo-text {
      font-size: 20px;
      font-weight: 700;
    }

    .sidebar-nav {
      flex: 1;
      padding: 16px 0;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 24px;
      color: rgba(255, 255, 255, 0.7);
      text-decoration: none;
      transition: all 0.2s;
      border: none;
      background: none;
      width: 100%;
      font-size: 15px;
      cursor: pointer;
      text-align: left;
    }

    .nav-item:hover {
      background: rgba(255, 255, 255, 0.1);
      color: white;
    }

    .nav-item.active {
      background: rgba(255, 107, 53, 0.2);
      color: #ff6b35;
      border-right: 3px solid #ff6b35;
    }

    .nav-item .material-icons {
      font-size: 22px;
    }

    .sidebar-footer {
      padding: 16px 0;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }

    .logout-btn {
      color: #ff6b6b;
    }

    .logout-btn:hover {
      background: rgba(255, 107, 107, 0.1);
    }

    .main-content {
      flex: 1;
      margin-left: 260px;
      display: flex;
      flex-direction: column;
    }

    .admin-header {
      background: white;
      padding: 20px 32px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
      position: sticky;
      top: 0;
      z-index: 50;
    }

    .admin-header h1 {
      font-size: 24px;
      font-weight: 600;
      color: #1a1a2e;
      margin: 0;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #666;
    }

    .content-area {
      padding: 32px;
      flex: 1;
    }
  `]
})
export class AdminLayoutComponent {
  authService = inject(AuthService);
  private router = inject(Router);

  pageTitle = 'Dashboard';

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
