import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService, Notification } from '../../../core/services/notification.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, DatePipe],
  template: `
    <header class="header">
      <div class="container header-content">
        <a routerLink="/" class="logo">
          <span class="logo-icon">🍳</span>
          <span class="logo-text">FoodReviewHome</span>
        </a>

        <nav class="nav">
          <a routerLink="/" class="nav-link">Trang chủ</a>
          <a routerLink="/posts" class="nav-link">Công thức</a>
          <a routerLink="/search" class="nav-link">
            <span class="material-icons">search</span>
          </a>
        </nav>

        <div class="header-actions">
          @if (authService.isLoggedIn()) {
            @if (authService.currentUser()?.role === 'Admin') {
              <a routerLink="/admin" class="btn btn-admin">
                <span class="material-icons">admin_panel_settings</span>
                Admin
              </a>
            }
            <a routerLink="/create-post" class="btn btn-primary">
              <span class="material-icons">add</span>
              Đăng bài
            </a>
            <a routerLink="/favorites" class="nav-link">
              <span class="material-icons">favorite</span>
            </a>
            <a routerLink="/messenger" class="nav-link">
              <span class="material-icons">chat</span>
            </a>
            <!-- Notification Bell -->
            <div class="notification-wrapper">
              <button class="notification-btn" (click)="toggleNotifications()">
                <span class="material-icons">notifications</span>
                @if (notificationService.unreadCount() > 0) {
                  <span class="notification-badge">{{ notificationService.unreadCount() > 99 ? '99+' : notificationService.unreadCount() }}</span>
                }
              </button>
              @if (showNotifications) {
                <div class="notification-dropdown">
                  <div class="notification-header">
                    <h4>Thông báo</h4>
                    @if (notificationService.unreadCount() > 0) {
                      <button class="mark-all-read" (click)="markAllAsRead()">Đánh dấu đã đọc</button>
                    }
                  </div>
                  <div class="notification-list">
                    @if (notificationService.notifications().length === 0) {
                      <div class="notification-empty">
                        <span class="material-icons">notifications_none</span>
                        <p>Chưa có thông báo nào</p>
                      </div>
                    } @else {
                      @for (notification of notificationService.notifications(); track notification.id) {
                        <div class="notification-item" [class.unread]="!notification.isRead" (click)="onNotificationClick(notification)">
                          <div class="notification-icon">
                            @switch (notification.type) {
                              @case ('post_liked') {
                                <span class="material-icons like">favorite</span>
                              }
                              @case ('new_comment') {
                                <span class="material-icons comment">chat_bubble</span>
                              }
                              @case ('comment_reply') {
                                <span class="material-icons comment">reply</span>
                              }
                              @case ('new_follower') {
                                <span class="material-icons follow">person_add</span>
                              }
                              @case ('post_approved') {
                                <span class="material-icons approved">check_circle</span>
                              }
                              @case ('post_rejected') {
                                <span class="material-icons rejected">cancel</span>
                              }
                              @default {
                                <span class="material-icons">notifications</span>
                              }
                            }
                          </div>
                          <div class="notification-content">
                            <p class="notification-text">{{ notification.content }}</p>
                            <span class="notification-time">{{ notification.createdAt | date:'dd/MM/yyyy HH:mm' }}</span>
                          </div>
                        </div>
                      }
                    }
                  </div>
                </div>
              }
            </div>
            <div class="user-menu">
              <a [routerLink]="['/profile', authService.currentUser()?.id]" class="user-avatar">
                @if (authService.currentUser()?.avatar) {
                  <img [src]="authService.currentUser()?.avatar" alt="Avatar" />
                } @else {
                  <span class="material-icons">account_circle</span>
                }
              </a>
              <button class="btn-logout" (click)="logout()">
                <span class="material-icons">logout</span>
              </button>
            </div>
          } @else {
            <a routerLink="/login" class="btn btn-outline">Đăng nhập</a>
            <a routerLink="/register" class="btn btn-primary">Đăng ký</a>
          }
        </div>

        <button class="mobile-menu-btn" (click)="toggleMobileMenu()">
          <span class="material-icons">menu</span>
        </button>
      </div>

      @if (mobileMenuOpen) {
        <div class="mobile-menu">
          <a routerLink="/" class="mobile-nav-link" (click)="closeMobileMenu()">Trang chủ</a>
          <a routerLink="/posts" class="mobile-nav-link" (click)="closeMobileMenu()">Công thức</a>
          <a routerLink="/search" class="mobile-nav-link" (click)="closeMobileMenu()">Tìm kiếm</a>
          @if (authService.isLoggedIn()) {
            @if (authService.currentUser()?.role === 'Admin') {
              <a routerLink="/admin" class="mobile-nav-link admin" (click)="closeMobileMenu()">
                <span class="material-icons">admin_panel_settings</span>
                Admin Panel
              </a>
            }
            <a routerLink="/create-post" class="mobile-nav-link" (click)="closeMobileMenu()">Đăng bài</a>
            <a routerLink="/favorites" class="mobile-nav-link" (click)="closeMobileMenu()">Yêu thích</a>
            <a [routerLink]="['/profile', authService.currentUser()?.id]" class="mobile-nav-link" (click)="closeMobileMenu()">Hồ sơ</a>
            <button class="mobile-nav-link" (click)="logout(); closeMobileMenu()">Đăng xuất</button>
          } @else {
            <a routerLink="/login" class="mobile-nav-link" (click)="closeMobileMenu()">Đăng nhập</a>
            <a routerLink="/register" class="mobile-nav-link" (click)="closeMobileMenu()">Đăng ký</a>
          }
        </div>
      }
    </header>
  `,
  styles: [
    `
      .header {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        background: white;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        z-index: 1000;
      }

      .header-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        height: 70px;
      }

      .logo {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 24px;
        font-weight: 700;
        color: var(--primary-color);
      }

      .logo-icon {
        font-size: 28px;
      }

      .nav {
        display: flex;
        align-items: center;
        gap: 24px;
      }

      .nav-link {
        color: var(--text-color);
        font-weight: 500;
        transition: color 0.2s;
        display: flex;
        align-items: center;

        &:hover {
          color: var(--primary-color);
        }

        .material-icons {
          font-size: 24px;
        }
      }

      .header-actions {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .btn-admin {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 8px 16px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 6px;
        font-weight: 500;
        font-size: 14px;
        transition: transform 0.2s, box-shadow 0.2s;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }

        .material-icons {
          font-size: 18px;
        }
      }

      .user-menu {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .user-avatar {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--bg-color);

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .material-icons {
          font-size: 40px;
          color: var(--text-light);
        }
      }

      .btn-logout {
        padding: 8px;
        border-radius: 8px;
        color: var(--text-light);
        transition: all 0.2s;

        &:hover {
          background: var(--bg-color);
          color: var(--error-color);
        }
      }

      .mobile-menu-btn {
        display: none;
        padding: 8px;
        color: var(--text-color);
      }

      .mobile-menu {
        display: none;
        flex-direction: column;
        padding: 16px;
        background: white;
        border-top: 1px solid var(--border-color);
      }

      .mobile-nav-link {
        padding: 12px 16px;
        color: var(--text-color);
        font-weight: 500;
        border-radius: 8px;
        text-align: left;
        width: 100%;

        &:hover {
          background: var(--bg-color);
        }
      }

      @media (max-width: 768px) {
        .nav,
        .header-actions {
          display: none;
        }

        .mobile-menu-btn {
          display: block;
        }

        .mobile-menu {
          display: flex;
        }
      }

      /* Notification Styles */
      .notification-wrapper {
        position: relative;
      }

      .notification-btn {
        position: relative;
        padding: 8px;
        border-radius: 50%;
        color: var(--text-color);
        transition: all 0.2s;
        background: transparent;
        border: none;
        cursor: pointer;

        &:hover {
          background: var(--bg-color);
          color: var(--primary-color);
        }

        .material-icons {
          font-size: 24px;
        }
      }

      .notification-badge {
        position: absolute;
        top: 2px;
        right: 2px;
        min-width: 18px;
        height: 18px;
        padding: 0 5px;
        background: linear-gradient(135deg, #ff6b6b 0%, #ee5a5a 100%);
        color: white;
        font-size: 11px;
        font-weight: 600;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 4px rgba(238, 90, 90, 0.4);
        animation: pulse 2s infinite;
      }

      @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.1); }
      }

      .notification-dropdown {
        position: absolute;
        top: 100%;
        right: 0;
        margin-top: 8px;
        width: 360px;
        max-height: 480px;
        background: white;
        border-radius: 12px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
        overflow: hidden;
        z-index: 1001;
        animation: slideDown 0.2s ease;
      }

      @keyframes slideDown {
        from {
          opacity: 0;
          transform: translateY(-10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      .notification-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px;
        border-bottom: 1px solid var(--border-color);
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;

        h4 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
        }

        .mark-all-read {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.8);
          background: transparent;
          border: none;
          cursor: pointer;
          padding: 4px 8px;
          border-radius: 4px;
          transition: all 0.2s;

          &:hover {
            background: rgba(255, 255, 255, 0.2);
            color: white;
          }
        }
      }

      .notification-list {
        max-height: 400px;
        overflow-y: auto;
      }

      .notification-empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 40px 20px;
        color: var(--text-light);

        .material-icons {
          font-size: 48px;
          margin-bottom: 12px;
          opacity: 0.5;
        }

        p {
          margin: 0;
          font-size: 14px;
        }
      }

      .notification-item {
        display: flex;
        gap: 12px;
        padding: 12px 16px;
        cursor: pointer;
        transition: background 0.2s;
        border-bottom: 1px solid var(--border-color);

        &:hover {
          background: var(--bg-color);
        }

        &.unread {
          background: rgba(102, 126, 234, 0.05);
          
          &:hover {
            background: rgba(102, 126, 234, 0.1);
          }
        }

        &:last-child {
          border-bottom: none;
        }
      }

      .notification-icon {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        background: var(--bg-color);

        .material-icons {
          font-size: 20px;
          
          &.like {
            color: #ff6b6b;
          }
          
          &.comment {
            color: #4ecdc4;
          }
          
          &.follow {
            color: #667eea;
          }
        }
      }

      .notification-content {
        flex: 1;
        min-width: 0;
      }

      .notification-text {
        margin: 0 0 4px 0;
        font-size: 14px;
        color: var(--text-color);
        line-height: 1.4;
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }

      .notification-time {
        font-size: 12px;
        color: var(--text-light);
      }
    `,
  ],
})
export class HeaderComponent implements OnInit, OnDestroy {
  authService = inject(AuthService);
  notificationService = inject(NotificationService);
  mobileMenuOpen = false;
  showNotifications = false;
  private refreshInterval: any;

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.loadNotifications();
      // Refresh notifications every 30 seconds
      this.refreshInterval = setInterval(() => {
        if (this.authService.isLoggedIn()) {
          this.loadNotifications();
        }
      }, 30000);
    }
  }

  ngOnDestroy(): void {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  }

  loadNotifications(): void {
    if (this.authService.isLoggedIn()) {
      this.notificationService.getMyUnreadCount().subscribe();
      this.notificationService.getMyNotifications(false, 1, 10).subscribe();
    }
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen = false;
  }

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
    if (this.showNotifications) {
      this.loadNotifications();
    }
  }

  markAllAsRead(): void {
    this.notificationService.markAllAsRead().subscribe();
  }

  private router = inject(Router);

  onNotificationClick(notification: Notification): void {
    if (!notification.isRead) {
      this.notificationService.markAsRead(notification.id).subscribe(() => {
        this.loadNotifications();
      });
    }
    this.showNotifications = false;

    // Navigate based on notification type and targetId
    if (notification.targetId) {
      switch (notification.type) {
        case 'post_liked':
        case 'new_comment':
        case 'comment_reply':
        case 'post_approved':
        case 'post_rejected':
          this.router.navigate(['/posts', notification.targetId]);
          break;
        case 'new_follower':
          this.router.navigate(['/profile', notification.targetId]);
          break;
        default:
          // For unknown types, try to go to post if targetId exists
          this.router.navigate(['/posts', notification.targetId]);
      }
    }
  }

  logout(): void {
    this.authService.logout();
  }
}

