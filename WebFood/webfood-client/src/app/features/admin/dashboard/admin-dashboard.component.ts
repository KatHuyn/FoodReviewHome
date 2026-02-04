import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminService, AdminStats } from '../../../core/services/admin.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="dashboard">
      @if (loading()) {
        <div class="loading">
          <span class="material-icons spin">refresh</span>
          <p>Đang tải dữ liệu...</p>
        </div>
      } @else {
        <div class="stats-grid">
          <div class="stat-card users">
            <div class="stat-icon">
              <span class="material-icons">people</span>
            </div>
            <div class="stat-info">
              <h3>{{ stats()?.totalUsers || 0 }}</h3>
              <p>Tổng Users</p>
            </div>
          </div>

          <div class="stat-card posts">
            <div class="stat-icon">
              <span class="material-icons">article</span>
            </div>
            <div class="stat-info">
              <h3>{{ stats()?.totalPosts || 0 }}</h3>
              <p>Tổng Posts</p>
            </div>
          </div>

          <div class="stat-card pending">
            <div class="stat-icon">
              <span class="material-icons">pending_actions</span>
            </div>
            <div class="stat-info">
              <h3>{{ stats()?.pendingPosts || 0 }}</h3>
              <p>Đang chờ duyệt</p>
            </div>
          </div>

          <div class="stat-card categories">
            <div class="stat-icon">
              <span class="material-icons">category</span>
            </div>
            <div class="stat-info">
              <h3>{{ stats()?.totalCategories || 0 }}</h3>
              <p>Danh mục</p>
            </div>
          </div>

          <div class="stat-card comments">
            <div class="stat-icon">
              <span class="material-icons">comment</span>
            </div>
            <div class="stat-info">
              <h3>{{ stats()?.totalComments || 0 }}</h3>
              <p>Comments</p>
            </div>
          </div>

          <div class="stat-card blocked">
            <div class="stat-icon">
              <span class="material-icons">block</span>
            </div>
            <div class="stat-info">
              <h3>{{ stats()?.blockedUsers || 0 }}</h3>
              <p>Users bị chặn</p>
            </div>
          </div>
        </div>

        <div class="quick-actions">
          <h2>Hành động nhanh</h2>
          <div class="actions-grid">
            <a routerLink="/admin/posts" [queryParams]="{status: 'pending'}" class="action-card">
              <span class="material-icons">pending_actions</span>
              <span>Duyệt bài viết</span>
            </a>
            <a routerLink="/admin/users" class="action-card">
              <span class="material-icons">person_add</span>
              <span>Quản lý users</span>
            </a>
            <a routerLink="/admin/categories" class="action-card">
              <span class="material-icons">add_box</span>
              <span>Thêm danh mục</span>
            </a>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .dashboard {
      animation: fadeIn 0.3s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .loading {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 64px;
      color: #666;
    }

    .spin {
      animation: spin 1s linear infinite;
      font-size: 48px;
      color: #ff6b35;
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 24px;
      margin-bottom: 32px;
    }

    .stat-card {
      background: white;
      border-radius: 12px;
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    }

    .stat-icon {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .stat-icon .material-icons {
      font-size: 28px;
      color: white;
    }

    .stat-card.users .stat-icon { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
    .stat-card.posts .stat-icon { background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); }
    .stat-card.pending .stat-icon { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); }
    .stat-card.categories .stat-icon { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); }
    .stat-card.comments .stat-icon { background: linear-gradient(135deg, #fa709a 0%, #fee140 100%); }
    .stat-card.blocked .stat-icon { background: linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%); }

    .stat-info h3 {
      font-size: 28px;
      font-weight: 700;
      margin: 0 0 4px;
      color: #1a1a2e;
    }

    .stat-info p {
      margin: 0;
      color: #666;
      font-size: 14px;
    }

    .quick-actions {
      background: white;
      border-radius: 12px;
      padding: 24px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }

    .quick-actions h2 {
      font-size: 18px;
      font-weight: 600;
      margin: 0 0 16px;
      color: #1a1a2e;
    }

    .actions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 16px;
    }

    .action-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 8px;
      text-decoration: none;
      color: #1a1a2e;
      transition: all 0.2s;
    }

    .action-card:hover {
      background: #ff6b35;
      color: white;
    }

    .action-card .material-icons {
      font-size: 32px;
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  private adminService = inject(AdminService);

  stats = signal<AdminStats | null>(null);
  loading = signal(true);

  ngOnInit() {
    this.loadStats();
  }

  loadStats() {
    this.adminService.getStats().subscribe({
      next: (res) => {
        if (res.success) {
          this.stats.set(res.data);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }
}
