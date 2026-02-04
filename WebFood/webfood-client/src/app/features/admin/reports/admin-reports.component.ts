import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportService, Report, ReportStats } from '../../../core/services/report.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="admin-reports">
      <div class="page-header">
        <h1>Quản lý Báo cáo</h1>
        <div class="stats">
          <div class="stat-card">
            <span class="stat-label">Chờ xử lý</span>
            <span class="stat-value pending">{{ stats().pending }}</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">Đã xem xét</span>
            <span class="stat-value">{{ stats().reviewed }}</span>
          </div>
          <div class="stat-card">
            <span class="stat-label">Đã giải quyết</span>
            <span class="stat-value">{{ stats().resolved }}</span>
          </div>
        </div>
      </div>

      <div class="filters">
        <button
          class="filter-btn"
          [class.active]="selectedStatus() === 'all'"
          (click)="filterByStatus('all')"
        >
          Tất cả
        </button>
        <button
          class="filter-btn"
          [class.active]="selectedStatus() === 'pending'"
          (click)="filterByStatus('pending')"
        >
          Chờ xử lý
        </button>
        <button
          class="filter-btn"
          [class.active]="selectedStatus() === 'reviewed'"
          (click)="filterByStatus('reviewed')"
        >
          Đã xem xét
        </button>
        <button
          class="filter-btn"
          [class.active]="selectedStatus() === 'resolved'"
          (click)="filterByStatus('resolved')"
        >
          Đã giải quyết
        </button>
      </div>

      @if (loading()) {
        <div class="loading">Đang tải...</div>
      } @else if (reports().length === 0) {
        <div class="empty-state">
          <span class="material-icons">inbox</span>
          <p>Không có báo cáo nào</p>
        </div>
      } @else {
        <div class="reports-table">
          <table>
            <thead>
              <tr>
                <th>Loại</th>
                <th>Người báo cáo</th>
                <th>Lý do</th>
                <th>Trạng thái</th>
                <th>Ngày tạo</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              @for (report of reports(); track report.id) {
                <tr>
                  <td>
                    <span class="type-badge" [class]="report.type">
                      {{ report.type === 'post' ? 'Bài viết' : 'Bình luận' }}
                    </span>
                  </td>
                  <td>
                    <div class="reporter">
                      @if (report.reporter.avatar) {
                        <img [src]="report.reporter.avatar" [alt]="report.reporter.username" />
                      } @else {
                        <span class="material-icons">account_circle</span>
                      }
                      <span>{{ report.reporter.username }}</span>
                    </div>
                  </td>
                  <td>
                    <div class="reason">
                      <strong>{{ getReasonLabel(report.reason) }}</strong>
                      @if (report.description) {
                        <p>{{ report.description }}</p>
                      }
                    </div>
                  </td>
                  <td>
                    <span class="status-badge" [class]="report.status">
                      {{ getStatusLabel(report.status) }}
                    </span>
                  </td>
                  <td>{{ report.createdAt | date: 'dd/MM/yyyy HH:mm' }}</td>
                  <td>
                    <div class="actions">
                      <a
                        [href]="getTargetUrl(report)"
                        target="_blank"
                        class="btn-view"
                        title="Xem"
                      >
                        <span class="material-icons">visibility</span>
                      </a>
                      @if (report.status === 'pending') {
                        <button
                          class="btn-resolve"
                          (click)="resolveReport(report.id, 'reviewed')"
                          title="Đánh dấu đã xem"
                        >
                          <span class="material-icons">done</span>
                        </button>
                        <button
                          class="btn-resolve success"
                          (click)="resolveReport(report.id, 'resolved')"
                          title="Giải quyết"
                        >
                          <span class="material-icons">check_circle</span>
                        </button>
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: [`
    .admin-reports {
      padding: 0;
    }

    .page-header {
      margin-bottom: 32px;

      h1 {
        font-size: 28px;
        font-weight: 700;
        margin-bottom: 16px;
        color: #1a1a2e;
      }
    }

    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }

    .stat-card {
      background: white;
      padding: 24px;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
      display: flex;
      flex-direction: column;
      gap: 8px;

      .stat-label {
        font-size: 13px;
        color: #666;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }

      .stat-value {
        font-size: 32px;
        font-weight: 700;
        color: #1a1a2e;

        &.pending {
          color: #ff9800;
        }
      }
    }

    .filters {
      display: flex;
      gap: 12px;
      margin-bottom: 24px;
    }

    .filter-btn {
      padding: 8px 16px;
      border: 1px solid #ddd;
      background: white;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.2s;
      color: #666;

      &:hover {
        border-color: #ff6b35;
        color: #ff6b35;
      }

      &.active {
        background: #ff6b35;
        color: white;
        border-color: #ff6b35;
      }
    }

    .reports-table {
      background: white;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);

      table {
        width: 100%;
        border-collapse: collapse;

        thead {
          background: #f8f9fa;

          th {
            padding: 18px 16px;
            text-align: left;
            font-weight: 600;
            font-size: 14px;
            color: #1a1a2e;
            border-bottom: 2px solid #eee;
          }
        }

        tbody {
          tr {
            border-bottom: 1px solid #eee;
            transition: background 0.2s;

            &:last-child {
              border-bottom: none;
            }

            &:hover {
              background: #fafafa;
            }

            td {
              padding: 16px;
              vertical-align: middle;
            }
          }
        }
      }
    }

    .type-badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;

      &.post {
        background: rgba(33, 150, 243, 0.1);
        color: #2196f3;
      }

      &.comment {
        background: rgba(156, 39, 176, 0.1);
        color: #9c27b0;
      }
    }

    .reporter {
      display: flex;
      align-items: center;
      gap: 10px;

      img, .material-icons {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        object-fit: cover;
        font-size: 32px;
        color: #ccc;
      }

      span:not(.material-icons) {
        font-weight: 500;
        color: #1a1a2e;
      }
    }

    .reason {
      strong {
        display: block;
        margin-bottom: 4px;
        color: #1a1a2e;
        font-size: 14px;
      }

      p {
        font-size: 12px;
        color: #666;
        margin: 0;
        max-width: 300px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    .status-badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;

      &.pending {
        background: rgba(255, 152, 0, 0.1);
        color: #ff9800;
      }

      &.reviewed {
        background: rgba(33, 150, 243, 0.1);
        color: #2196f3;
      }

      &.resolved {
        background: rgba(76, 175, 80, 0.1);
        color: #4caf50;
      }
    }

    .actions {
      display: flex;
      gap: 8px;

      button, a {
        width: 32px;
        height: 32px;
        border: none;
        background: #f0f0f0;
        border-radius: 6px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
        text-decoration: none;
        color: #666;

        .material-icons {
          font-size: 18px;
        }

        &:hover {
          background: #ff6b35;
          color: white;
        }

        &.success:hover {
          background: #4caf50;
        }
      }
    }

    .loading, .empty-state {
      text-align: center;
      padding: 80px 20px;
      color: #999;
      background: white;
      border-radius: 16px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);

      .material-icons {
        font-size: 56px;
        margin-bottom: 16px;
        display: block;
        color: #ddd;
      }
    }
  `],
})
export class AdminReportsComponent implements OnInit {
  private reportService = inject(ReportService);
  private toastService = inject(ToastService);

  reports = signal<Report[]>([]);
  loading = signal(true);
  selectedStatus = signal<string>('all');
  stats = signal<ReportStats>({ pending: 0, reviewed: 0, resolved: 0, total: 0 });

  ngOnInit(): void {
    this.loadStats();
    this.loadReports();
  }

  loadStats(): void {
    this.reportService.getReportStats().subscribe({
      next: (response) => {
        if (response.success) {
          this.stats.set(response.data);
        }
      },
    });
  }

  loadReports(status?: string): void {
    this.loading.set(true);
    this.reportService.getReports(status).subscribe({
      next: (response) => {
        if (response.success) {
          this.reports.set(response.data.items);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  filterByStatus(status: string): void {
    this.selectedStatus.set(status);
    this.loadReports(status);
  }

  resolveReport(id: number, status: string): void {
    this.reportService.resolveReport(id, status).subscribe({
      next: () => {
        this.toastService.success('Đã cập nhật trạng thái báo cáo');
        this.loadReports(this.selectedStatus());
        this.loadStats();
      },
      error: () => {
        this.toastService.error('Không thể cập nhật báo cáo');
      },
    });
  }

  getTargetUrl(report: Report): string {
    return `/posts/${report.targetId}`;
  }

  getReasonLabel(reason: string): string {
    const labels: Record<string, string> = {
      spam: 'Spam hoặc lừa đảo',
      inappropriate: 'Nội dung không phù hợp',
      harassment: 'Quấy rối hoặc bắt nạt',
      copyright: 'Vi phạm bản quyền',
      misinformation: 'Thông tin sai lệch',
      other: 'Lý do khác',
    };
    return labels[reason] || reason;
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      pending: 'Chờ xử lý',
      reviewed: 'Đã xem xét',
      resolved: 'Đã giải quyết',
    };
    return labels[status] || status;
  }
}

