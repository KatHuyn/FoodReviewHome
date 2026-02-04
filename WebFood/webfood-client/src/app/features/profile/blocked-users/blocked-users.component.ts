import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UserBlockService, BlockedUser } from '../../../core/services/user-block.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

@Component({
    selector: 'app-blocked-users',
    standalone: true,
    imports: [CommonModule, RouterLink, LoadingComponent],
    template: `
    <div class="blocked-users-page container">
      <div class="header">
        <a routerLink="/profile/me" class="back-link">
          <span class="material-icons">arrow_back</span>
          Quay lại hồ sơ
        </a>
        <h1>Danh sách người dùng đã chặn</h1>
        <p class="description">
          Những người này sẽ không thể nhắn tin, xem bài viết hoặc tìm thấy hồ sơ của bạn.
          Bạn cũng sẽ không thấy nội dung của họ.
        </p>
      </div>

      @if (loading()) {
        <app-loading />
      } @else if (blockedUsers().length === 0) {
        <div class="empty-state">
          <span class="material-icons">block</span>
          <h3>Danh sách rỗng</h3>
          <p>Bạn chưa chặn người dùng nào.</p>
        </div>
      } @else {
        <div class="blocked-list">
          @for (item of blockedUsers(); track item.id) {
            <div class="blocked-card">
              <div class="user-info">
                <div class="avatar">
                  @if (item.user.avatar) {
                    <img [src]="item.user.avatar" [alt]="item.user.username" />
                  } @else {
                    <span class="material-icons">account_circle</span>
                  }
                </div>
                <div class="details">
                  <span class="username">{{ item.user.username }}</span>
                  <span class="blocked-date">Đã chặn vào {{ item.createdAt | date:'dd/MM/yyyy' }}</span>
                </div>
              </div>
              <button class="btn btn-outline-danger" (click)="unblock(item.user.id)">
                Bỏ chặn
              </button>
            </div>
          }
        </div>
      }
    </div>
  `,
    styles: [`
    .blocked-users-page {
      padding: 40px 16px;
      max-width: 800px;
    }

    .header {
      margin-bottom: 32px;

      .back-link {
        display: flex;
        align-items: center;
        gap: 8px;
        color: var(--text-light);
        text-decoration: none;
        margin-bottom: 16px;
        font-size: 14px;
        transition: color 0.2s;

        &:hover {
          color: var(--primary-color);
        }

        .material-icons {
          font-size: 18px;
        }
      }

      h1 {
        font-size: 28px;
        font-weight: 700;
        margin-bottom: 8px;
        color: var(--text-color);
      }

      .description {
        color: var(--text-light);
        font-size: 15px;
      }
    }

    .empty-state {
      text-align: center;
      padding: 64px 0;
      background: white;
      border-radius: 16px;
      box-shadow: var(--shadow-sm);

      .material-icons {
        font-size: 64px;
        color: #eee;
        margin-bottom: 16px;
      }

      h3 {
        margin-bottom: 8px;
        color: var(--text-color);
      }

      p {
        color: var(--text-light);
      }
    }

    .blocked-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .blocked-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: white;
      padding: 16px 20px;
      border-radius: 12px;
      box-shadow: var(--shadow-sm);
      transition: transform 0.2s;

      &:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-md);
      }

      .user-info {
        display: flex;
        align-items: center;
        gap: 16px;

        .avatar {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          overflow: hidden;
          background: #f5f5f5;
          display: flex;
          align-items: center;
          justify-content: center;

          img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }

          .material-icons {
            font-size: 32px;
            color: #ccc;
          }
        }

        .details {
          display: flex;
          flex-direction: column;

          .username {
            font-weight: 600;
            font-size: 16px;
            color: var(--text-color);
          }

          .blocked-date {
            font-size: 13px;
            color: var(--text-light);
          }
        }
      }

      .btn-outline-danger {
        border: 1px solid #ff4d4f;
        color: #ff4d4f;
        background: transparent;
        padding: 6px 16px;
        border-radius: 6px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;

        &:hover {
          background: #ff4d4f;
          color: white;
        }
      }
    }
  `]
})
export class BlockedUsersComponent implements OnInit {
    private userBlockService = inject(UserBlockService);
    private toastService = inject(ToastService);

    blockedUsers = signal<BlockedUser[]>([]);
    loading = signal(true);

    ngOnInit(): void {
        this.fetchBlockedUsers();
    }

    fetchBlockedUsers(): void {
        this.loading.set(true);
        this.userBlockService.getBlockedUsers().subscribe({
            next: (res) => {
                if (res.success) {
                    this.blockedUsers.set(res.data);
                }
                this.loading.set(false);
            },
            error: () => {
                this.toastService.error('Không thể tải danh sách người dùng bị chặn');
                this.loading.set(false);
            }
        });
    }

    unblock(userId: number): void {
        this.userBlockService.unblockUser(userId).subscribe({
            next: (res) => {
                if (res.success) {
                    this.toastService.success('Đã bỏ chặn người dùng');
                    this.blockedUsers.update(users => users.filter(u => u.user.id !== userId));
                }
            },
            error: () => {
                this.toastService.error('Không thể bỏ chặn người dùng');
            }
        });
    }
}
