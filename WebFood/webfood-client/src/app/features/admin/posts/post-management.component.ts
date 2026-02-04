import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminService, AdminPost } from '../../../core/services/admin.service';

@Component({
  selector: 'app-post-management',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="post-management">
      <div class="toolbar">
        <div class="search-box">
          <span class="material-icons">search</span>
          <input 
            type="text" 
            placeholder="Tìm kiếm bài viết..." 
            [(ngModel)]="searchTerm"
            (input)="filterPosts()"
          />
        </div>
        <div class="filters">
          <select [(ngModel)]="filterStatus" (change)="onStatusChange()">
            <option value="all">Tất cả</option>
            <option value="pending">Chờ duyệt</option>
            <option value="approved">Đã duyệt</option>
            <option value="rejected">Đã từ chối</option>
          </select>
        </div>
      </div>

      @if (loading()) {
        <div class="loading">
          <span class="material-icons spin">refresh</span>
          <p>Đang tải...</p>
        </div>
      } @else {
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Ảnh</th>
                <th>Tiêu đề</th>
                <th>Tác giả</th>
                <th>Danh mục</th>
                <th>Trạng thái</th>
                <th>Ngày tạo</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              @for (post of filteredPosts(); track post.id) {
                <tr>
                  <td>{{ post.id }}</td>
                  <td>
                    <div class="cover-image">
                      @if (post.coverImage) {
                        <img [src]="post.coverImage" alt="Cover" />
                      } @else {
                        <span class="material-icons">image</span>
                      }
                    </div>
                  </td>
                  <td class="title-cell">
                    <a [href]="'/posts/' + post.id" target="_blank">{{ post.title }}</a>
                  </td>
                  <td>{{ post.user.username }}</td>
                  <td>{{ post.categoryName || '-' }}</td>
                  <td>
                    <span class="status-badge" [class]="post.status">
                      @switch (post.status) {
                        @case ('pending') {
                          <span class="material-icons">schedule</span>
                          Chờ duyệt
                        }
                        @case ('approved') {
                          <span class="material-icons">check_circle</span>
                          Đã duyệt
                        }
                        @case ('rejected') {
                          <span class="material-icons">cancel</span>
                          Từ chối
                        }
                      }
                    </span>
                  </td>
                  <td>{{ formatDate(post.createdAt) }}</td>
                  <td>
                    <div class="actions">
                      @if (post.status === 'pending') {
                        <button class="btn-action approve" title="Duyệt" (click)="approvePost(post)">
                          <span class="material-icons">check</span>
                        </button>
                        <button class="btn-action reject" title="Từ chối" (click)="openRejectModal(post)">
                          <span class="material-icons">close</span>
                        </button>
                      }
                      <button class="btn-action view" title="Xem" (click)="viewPost(post)">
                        <span class="material-icons">visibility</span>
                      </button>
                      <button class="btn-action delete" title="Xóa" (click)="confirmDelete(post)">
                        <span class="material-icons">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="8" class="empty">Không có bài viết nào</td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <div class="pagination">
          <button [disabled]="currentPage() === 1" (click)="changePage(currentPage() - 1)">
            <span class="material-icons">chevron_left</span>
          </button>
          <span>Trang {{ currentPage() }} / {{ totalPages() }}</span>
          <button [disabled]="currentPage() >= totalPages()" (click)="changePage(currentPage() + 1)">
            <span class="material-icons">chevron_right</span>
          </button>
        </div>
      }

      <!-- Reject Modal -->
      @if (showRejectModal()) {
        <div class="modal-overlay" (click)="closeRejectModal()">
          <div class="modal" (click)="$event.stopPropagation()">
            <h3>Từ chối bài viết</h3>
            <p>Bạn đang từ chối: <strong>{{ selectedPost()?.title }}</strong></p>
            <div class="form-group">
              <label>Lý do từ chối:</label>
              <textarea 
                [(ngModel)]="rejectReason" 
                placeholder="Nhập lý do từ chối bài viết này..."
                rows="3"
              ></textarea>
            </div>
            <div class="modal-actions">
              <button class="btn-cancel" (click)="closeRejectModal()">Hủy</button>
              <button class="btn-confirm" (click)="rejectPost()">Xác nhận</button>
            </div>
          </div>
        </div>
      }

      <!-- Delete Modal -->
      @if (showDeleteModal()) {
        <div class="modal-overlay" (click)="closeDeleteModal()">
          <div class="modal" (click)="$event.stopPropagation()">
            <h3>Xác nhận xóa</h3>
            <p>Bạn có chắc muốn xóa bài viết: <strong>{{ selectedPost()?.title }}</strong>?</p>
            <p class="warning">Hành động này không thể hoàn tác!</p>
            <div class="modal-actions">
              <button class="btn-cancel" (click)="closeDeleteModal()">Hủy</button>
              <button class="btn-delete" (click)="deletePost()">Xóa</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .post-management {
      animation: fadeIn 0.3s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      gap: 16px;
      flex-wrap: wrap;
    }

    .search-box {
      display: flex;
      align-items: center;
      background: white;
      border-radius: 8px;
      padding: 8px 16px;
      gap: 8px;
      flex: 1;
      max-width: 400px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }

    .search-box input {
      border: none;
      outline: none;
      flex: 1;
      font-size: 14px;
    }

    .filters select {
      padding: 10px 16px;
      border: none;
      border-radius: 8px;
      background: white;
      font-size: 14px;
      cursor: pointer;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }

    .loading {
      display: flex;
      flex-direction: column;
      align-items: center;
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

    .table-container {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
    }

    .data-table th,
    .data-table td {
      padding: 14px 16px;
      text-align: left;
      border-bottom: 1px solid #eee;
    }

    .data-table th {
      background: #f8f9fa;
      font-weight: 600;
      color: #1a1a2e;
      font-size: 13px;
      text-transform: uppercase;
    }

    .data-table tr:hover {
      background: #f8f9fa;
    }

    .cover-image {
      width: 60px;
      height: 40px;
      border-radius: 6px;
      overflow: hidden;
      background: #eee;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .cover-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .cover-image .material-icons {
      color: #ccc;
    }

    .title-cell {
      max-width: 200px;
    }

    .title-cell a {
      color: #1a1a2e;
      text-decoration: none;
      font-weight: 500;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .title-cell a:hover {
      color: #ff6b35;
    }

    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
    }

    .status-badge .material-icons {
      font-size: 16px;
    }

    .status-badge.pending {
      background: #fff3e0;
      color: #e65100;
    }

    .status-badge.approved {
      background: #e8f5e9;
      color: #2e7d32;
    }

    .status-badge.rejected {
      background: #ffebee;
      color: #c62828;
    }

    .actions {
      display: flex;
      gap: 8px;
    }

    .btn-action {
      width: 36px;
      height: 36px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
    }

    .btn-action .material-icons {
      font-size: 20px;
    }

    .btn-action.approve {
      background: #e8f5e9;
      color: #2e7d32;
    }

    .btn-action.approve:hover {
      background: #2e7d32;
      color: white;
    }

    .btn-action.reject {
      background: #fff3e0;
      color: #e65100;
    }

    .btn-action.reject:hover {
      background: #e65100;
      color: white;
    }

    .btn-action.view {
      background: #e3f2fd;
      color: #1976d2;
    }

    .btn-action.view:hover {
      background: #1976d2;
      color: white;
    }

    .btn-action.delete {
      background: #ffebee;
      color: #c62828;
    }

    .btn-action.delete:hover {
      background: #c62828;
      color: white;
    }

    .empty {
      text-align: center;
      color: #666;
      padding: 48px !important;
    }

    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 16px;
      margin-top: 24px;
    }

    .pagination button {
      width: 40px;
      height: 40px;
      border: none;
      border-radius: 8px;
      background: white;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }

    .pagination button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .pagination button:not(:disabled):hover {
      background: #ff6b35;
      color: white;
    }

    /* Modal */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal {
      background: white;
      border-radius: 12px;
      padding: 24px;
      width: 90%;
      max-width: 400px;
      animation: slideUp 0.3s ease;
    }

    @keyframes slideUp {
      from { transform: translateY(20px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }

    .modal h3 {
      margin: 0 0 16px;
      color: #1a1a2e;
    }

    .modal p {
      color: #666;
      margin: 0 0 16px;
    }

    .modal .warning {
      color: #c62828;
      font-size: 14px;
    }

    .form-group {
      margin-bottom: 16px;
    }

    .form-group label {
      display: block;
      margin-bottom: 8px;
      font-weight: 500;
      color: #1a1a2e;
    }

    .form-group textarea {
      width: 100%;
      padding: 12px;
      border: 1px solid #ddd;
      border-radius: 8px;
      font-size: 14px;
      resize: vertical;
    }

    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 24px;
    }

    .btn-cancel,
    .btn-confirm,
    .btn-delete {
      padding: 10px 20px;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      cursor: pointer;
      font-weight: 500;
    }

    .btn-cancel {
      background: #f5f5f5;
      color: #666;
    }

    .btn-confirm {
      background: #ff6b35;
      color: white;
    }

    .btn-delete {
      background: #c62828;
      color: white;
    }
  `]
})
export class PostManagementComponent implements OnInit {
  private adminService = inject(AdminService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  posts = signal<AdminPost[]>([]);
  filteredPosts = signal<AdminPost[]>([]);
  loading = signal(true);
  currentPage = signal(1);
  totalPages = signal(1);
  pageSize = 20;

  searchTerm = '';
  filterStatus = 'all';

  showRejectModal = signal(false);
  showDeleteModal = signal(false);
  selectedPost = signal<AdminPost | null>(null);
  rejectReason = '';

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['status']) {
        this.filterStatus = params['status'];
      }
      this.loadPosts();
    });
  }

  loadPosts() {
    this.loading.set(true);
    const status = this.filterStatus === 'all' ? undefined : this.filterStatus;
    
    this.adminService.getAllPosts(this.currentPage(), this.pageSize, status).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.posts.set(res.data.items || []);
          this.totalPages.set(Math.ceil((res.data.totalCount || 0) / this.pageSize) || 1);
          this.filterPosts();
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  onStatusChange() {
    this.currentPage.set(1);
    this.loadPosts();
  }

  filterPosts() {
    let filtered = this.posts();

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(p => 
        p.title.toLowerCase().includes(term) ||
        p.user.username.toLowerCase().includes(term)
      );
    }

    this.filteredPosts.set(filtered);
  }

  changePage(page: number) {
    this.currentPage.set(page);
    this.loadPosts();
  }

  approvePost(post: AdminPost) {
    this.adminService.approvePost(post.id).subscribe({
      next: (res) => {
        if (res.success) {
          this.loadPosts();
        }
      }
    });
  }

  openRejectModal(post: AdminPost) {
    this.selectedPost.set(post);
    this.rejectReason = '';
    this.showRejectModal.set(true);
  }

  closeRejectModal() {
    this.showRejectModal.set(false);
    this.selectedPost.set(null);
  }

  rejectPost() {
    const post = this.selectedPost();
    if (!post) return;

    this.adminService.rejectPost(post.id, this.rejectReason).subscribe({
      next: (res) => {
        if (res.success) {
          this.loadPosts();
          this.closeRejectModal();
        }
      }
    });
  }

  viewPost(post: AdminPost) {
    window.open(`/posts/${post.id}`, '_blank');
  }

  confirmDelete(post: AdminPost) {
    this.selectedPost.set(post);
    this.showDeleteModal.set(true);
  }

  closeDeleteModal() {
    this.showDeleteModal.set(false);
    this.selectedPost.set(null);
  }

  deletePost() {
    const post = this.selectedPost();
    if (!post) return;

    this.adminService.deletePost(post.id).subscribe({
      next: (res) => {
        if (res.success) {
          this.loadPosts();
          this.closeDeleteModal();
        }
      }
    });
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('vi-VN');
  }
}
