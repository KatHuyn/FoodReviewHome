import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService, AdminUser } from '../../../core/services/admin.service';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="user-management">
      <div class="toolbar">
        <div class="search-box">
          <span class="material-icons">search</span>
          <input 
            type="text" 
            placeholder="Tìm kiếm user..." 
            [(ngModel)]="searchTerm"
            (input)="filterUsers()"
          />
        </div>
        <div class="filters">
          <select [(ngModel)]="filterStatus" (change)="filterUsers()">
            <option value="all">Tất cả</option>
            <option value="active">Đang hoạt động</option>
            <option value="blocked">Đã chặn</option>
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
                <th>Avatar</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Trạng thái</th>
                <th>Ngày tạo</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              @for (user of filteredUsers(); track user.id) {
                <tr [class.blocked]="user.isBlocked">
                  <td>{{ user.id }}</td>
                  <td>
                    <div class="avatar">
                      @if (user.avatar) {
                        <img [src]="user.avatar" alt="Avatar" />
                      } @else {
                        <span class="material-icons">account_circle</span>
                      }
                    </div>
                  </td>
                  <td>{{ user.username }}</td>
                  <td>{{ user.email }}</td>
                  <td>
                    <div class="role-selector">
                      <select 
                        [value]="user.roleName || 'User'" 
                        (change)="changeUserRole(user, $event)"
                        class="role-select"
                        [class.admin]="user.roleName === 'Admin'"
                      >
                        <option value="User">User</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </div>
                  </td>
                  <td>
                    @if (user.isBlocked) {
                      <span class="status-badge blocked">
                        <span class="material-icons">block</span>
                        Đã chặn
                      </span>
                    } @else {
                      <span class="status-badge active">
                        <span class="material-icons">check_circle</span>
                        Hoạt động
                      </span>
                    }
                  </td>
                  <td>{{ formatDate(user.createdAt) }}</td>
                  <td>
                    <div class="actions">
                      @if (user.isBlocked) {
                        <button class="btn-action unblock" title="Bỏ chặn" (click)="unblockUser(user)">
                          <span class="material-icons">lock_open</span>
                        </button>
                      } @else {
                        <button class="btn-action block" title="Chặn" (click)="openBlockModal(user)">
                          <span class="material-icons">block</span>
                        </button>
                      }
                      <button class="btn-action delete" title="Xóa" (click)="confirmDelete(user)">
                        <span class="material-icons">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="8" class="empty">Không có user nào</td>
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

      <!-- Block Modal -->
      @if (showBlockModal()) {
        <div class="modal-overlay" (click)="closeBlockModal()">
          <div class="modal" (click)="$event.stopPropagation()">
            <h3>Chặn user</h3>
            <p>Bạn đang chặn user: <strong>{{ selectedUser()?.username }}</strong></p>
            <div class="form-group">
              <label>Lý do chặn:</label>
              <textarea 
                [(ngModel)]="blockReason" 
                placeholder="Nhập lý do chặn user này..."
                rows="3"
              ></textarea>
            </div>
            <div class="modal-actions">
              <button class="btn-cancel" (click)="closeBlockModal()">Hủy</button>
              <button class="btn-confirm" (click)="blockUser()">Xác nhận</button>
            </div>
          </div>
        </div>
      }

      <!-- Delete Modal -->
      @if (showDeleteModal()) {
        <div class="modal-overlay" (click)="closeDeleteModal()">
          <div class="modal" (click)="$event.stopPropagation()">
            <h3>Xác nhận xóa</h3>
            <p>Bạn có chắc muốn xóa user: <strong>{{ selectedUser()?.username }}</strong>?</p>
            <p class="warning">Hành động này không thể hoàn tác!</p>
            <div class="modal-actions">
              <button class="btn-cancel" (click)="closeDeleteModal()">Hủy</button>
              <button class="btn-delete" (click)="deleteUser()">Xóa</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .user-management {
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

    .search-box .material-icons {
      color: #666;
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

    .data-table tr.blocked {
      background: #fff5f5;
    }

    .avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      overflow: hidden;
      background: #eee;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .avatar .material-icons {
      font-size: 40px;
      color: #ccc;
    }

    .role-badge {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
      background: #e3f2fd;
      color: #1976d2;
    }

    .role-badge.admin {
      background: #fce4ec;
      color: #c2185b;
    }

    .role-selector {
      display: inline-block;
    }

    .role-select {
      padding: 6px 12px;
      border: 1px solid #ddd;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
      background: #e3f2fd;
      color: #1976d2;
      cursor: pointer;
      outline: none;
      transition: all 0.2s;
    }

    .role-select:hover {
      border-color: #1976d2;
    }

    .role-select.admin {
      background: #fce4ec;
      color: #c2185b;
      border-color: #f48fb1;
    }

    .role-select.admin:hover {
      border-color: #c2185b;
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

    .status-badge.active {
      background: #e8f5e9;
      color: #2e7d32;
    }

    .status-badge.blocked {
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

    .btn-action.block {
      background: #fff3e0;
      color: #e65100;
    }

    .btn-action.block:hover {
      background: #e65100;
      color: white;
    }

    .btn-action.unblock {
      background: #e8f5e9;
      color: #2e7d32;
    }

    .btn-action.unblock:hover {
      background: #2e7d32;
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
export class UserManagementComponent implements OnInit {
  private adminService = inject(AdminService);

  users = signal<AdminUser[]>([]);
  filteredUsers = signal<AdminUser[]>([]);
  loading = signal(true);
  currentPage = signal(1);
  totalPages = signal(1);
  pageSize = 20;

  searchTerm = '';
  filterStatus = 'all';

  showBlockModal = signal(false);
  showDeleteModal = signal(false);
  selectedUser = signal<AdminUser | null>(null);
  blockReason = '';

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading.set(true);
    this.adminService.getAllUsers(this.currentPage(), this.pageSize, true).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.users.set(res.data.items || []);
          this.totalPages.set(Math.ceil((res.data.totalCount || 0) / this.pageSize) || 1);
          this.filterUsers();
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  filterUsers() {
    let filtered = this.users();

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(u => 
        u.username.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term)
      );
    }

    if (this.filterStatus === 'active') {
      filtered = filtered.filter(u => !u.isBlocked);
    } else if (this.filterStatus === 'blocked') {
      filtered = filtered.filter(u => u.isBlocked);
    }

    this.filteredUsers.set(filtered);
  }

  changePage(page: number) {
    this.currentPage.set(page);
    this.loadUsers();
  }

  openBlockModal(user: AdminUser) {
    this.selectedUser.set(user);
    this.blockReason = '';
    this.showBlockModal.set(true);
  }

  closeBlockModal() {
    this.showBlockModal.set(false);
    this.selectedUser.set(null);
  }

  blockUser() {
    const user = this.selectedUser();
    if (!user) return;

    this.adminService.blockUser(user.id, this.blockReason).subscribe({
      next: (res) => {
        if (res.success) {
          this.loadUsers();
          this.closeBlockModal();
        }
      }
    });
  }

  unblockUser(user: AdminUser) {
    this.adminService.unblockUser(user.id).subscribe({
      next: (res) => {
        if (res.success) {
          this.loadUsers();
        }
      }
    });
  }

  confirmDelete(user: AdminUser) {
    this.selectedUser.set(user);
    this.showDeleteModal.set(true);
  }

  closeDeleteModal() {
    this.showDeleteModal.set(false);
    this.selectedUser.set(null);
  }

  deleteUser() {
    const user = this.selectedUser();
    if (!user) return;

    this.adminService.deleteUser(user.id).subscribe({
      next: (res) => {
        if (res.success) {
          this.loadUsers();
          this.closeDeleteModal();
        }
      }
    });
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('vi-VN');
  }

  changeUserRole(user: AdminUser, event: Event) {
    const select = event.target as HTMLSelectElement;
    const newRole = select.value;
    
    if (newRole === user.roleName) return;

    this.adminService.assignRole(user.id, newRole).subscribe({
      next: (res) => {
        if (res.success) {
          // Update local data
          const users = this.users();
          const idx = users.findIndex(u => u.id === user.id);
          if (idx !== -1) {
            users[idx] = { ...users[idx], roleName: newRole };
            this.users.set([...users]);
            this.filterUsers();
          }
        } else {
          // Revert selection
          select.value = user.roleName || 'User';
          alert('Không thể thay đổi role: ' + (res.message || 'Lỗi không xác định'));
        }
      },
      error: (err) => {
        select.value = user.roleName || 'User';
        alert('Không thể thay đổi role');
      }
    });
  }
}
