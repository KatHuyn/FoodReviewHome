import { Component, inject, OnInit, signal, HostListener } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { PostService } from '../../core/services/post.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { UserBlockService } from '../../core/services/user-block.service';
import { UploadService } from '../../core/services/upload.service';
import { User } from '../../core/models/user.model';
import { Post } from '../../core/models/post.model';
import { PostCardComponent } from '../../shared/components/post-card/post-card.component';
import { LoadingComponent } from '../../shared/components/loading/loading.component';
import { environment } from '../../../environments/environment';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [RouterLink, PostCardComponent, LoadingComponent, DatePipe, FormsModule],
  template: `
    @if (loading()) {
      <app-loading />
    } @else if (user() && (isBlocked() || isBlockedBy())) {
      <div class="blocked-state container">
        <span class="material-icons">block</span>
        <h2>Người dùng này không khả dụng</h2>
        <p>Bạn hoặc người dùng này đã chặn nhau.</p>
        @if (isBlocked()) {
          <button class="btn btn-outline" (click)="unblockUser()">Bỏ chặn</button>
        }
        <a routerLink="/" class="btn btn-primary">Về trang chủ</a>
      </div>
    } @else if (user()) {
      <div class="profile-page">
        <!-- Profile Header -->
        <div class="profile-header">
          <div class="container">
            <div class="profile-info">
              <div class="avatar">
                @if (user()!.avatar) {
                  <img [src]="user()!.avatar" [alt]="user()!.username" />
                } @else {
                  <span class="material-icons">account_circle</span>
                }
              </div>
              <div class="info">
                <h1>{{ user()!.username }}</h1>
                @if (user()!.bio) {
                  <p class="bio">{{ user()!.bio }}</p>
                }
                <div class="stats">
                  <div class="stat">
                    <span class="value">{{ userPosts().length }}</span>
                    <span class="label">Bài viết</span>
                  </div>
                  <div class="stat">
                    <span class="value">{{ user()!.followerCount }}</span>
                    <span class="label">Người theo dõi</span>
                  </div>
                  <div class="stat">
                    <span class="value">{{ user()!.followingCount }}</span>
                    <span class="label">Đang theo dõi</span>
                  </div>
                </div>
                <p class="join-date">
                  <span class="material-icons">calendar_today</span>
                  Tham gia từ {{ user()!.createdAt | date : 'MM/yyyy' }}
                </p>
              </div>
            </div>

            @if (isOwnProfile()) {
              <div class="profile-actions">
                <button class="btn btn-primary" (click)="openEditModal()">
                  <span class="material-icons">edit</span>
                  Chỉnh sửa hồ sơ
                </button>
                <div class="dropdown">
                  <button class="btn btn-outline" (click)="toggleMoreMenu($event)">
                    <span class="material-icons">settings</span>
                    Cài đặt
                  </button>
                  
                  @if (showMoreMenu()) {
                    <div class="dropdown-menu">
                      @if (authService.isAdmin()) {
                        <a routerLink="/admin" class="dropdown-item">
                          <span class="material-icons">admin_panel_settings</span>
                          Trang Quản trị
                        </a>
                      }
                      <a routerLink="/blocked-users" class="dropdown-item">
                        <span class="material-icons">block</span>
                        Người dùng đã chặn
                      </a>
                    </div>
                  }
                </div>
              </div>
            } @else if (authService.isLoggedIn()) {
              <div class="profile-actions">
                <button
                  class="btn"
                  [class.btn-primary]="!isFollowing()"
                  [class.btn-outline]="isFollowing()"
                  (click)="toggleFollow()"
                >
                  {{ isFollowing() ? 'Đang theo dõi' : 'Theo dõi' }}
                </button>
                <a [routerLink]="['/messenger']" [queryParams]="{userId: user()!.id}" class="btn btn-message">
                  <span class="material-icons">chat</span>
                  Nhắn tin
                </a>
                
                <!-- More Options Dropdown -->
                <div class="dropdown">
                  <button class="btn btn-icon" (click)="toggleMoreMenu($event)">
                    <span class="material-icons">more_vert</span>
                  </button>
                  @if (showMoreMenu()) {
                    <div class="dropdown-menu">
                      @if (!isBlocked()) {
                        <button class="dropdown-item" (click)="blockUser()">
                          <span class="material-icons">block</span>
                          Chặn người dùng
                        </button>
                      } @else {
                        <button class="dropdown-item" (click)="unblockUser()">
                          <span class="material-icons">check_circle</span>
                          Bỏ chặn
                        </button>
                      }
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        </div>

        <!-- User Posts -->
        <div class="profile-content">
          <div class="container">
            <h2>Bài viết của {{ user()!.username }}</h2>

            @if (loadingPosts()) {
              <app-loading />
            } @else if (userPosts().length === 0) {
              <div class="empty-posts">
                <span class="material-icons">restaurant</span>
                <h3>Chưa có bài viết nào</h3>
                @if (isOwnProfile()) {
                  <p>Hãy chia sẻ công thức đầu tiên của bạn!</p>
                  <a routerLink="/create-post" class="btn btn-primary">Tạo bài viết</a>
                }
              </div>
            } @else {
              <div class="posts-grid">
                @for (post of userPosts(); track post.id) {
                  <div class="post-card-wrapper">
                    @if (isOwnProfile() && post.status !== 'approved') {
                      <div class="post-status-badge" [class]="post.status">
                        @if (post.status === 'pending') {
                          <span class="material-icons">hourglass_empty</span>
                          Đang chờ duyệt
                        } @else if (post.status === 'rejected') {
                          <span class="material-icons">cancel</span>
                          Bị từ chối
                        }
                      </div>
                    }
                    <app-post-card [post]="post" />
                    @if (isOwnProfile()) {
                      <div class="post-actions">
                        <a [routerLink]="['/edit-post', post.id]" class="edit-post-btn">
                          <span class="material-icons">edit</span>
                        </a>
                        <button class="delete-post-btn" (click)="deletePost(post)">
                          <span class="material-icons">delete</span>
                        </button>
                      </div>
                    }
                  </div>
                }
              </div>
            }
          </div>
        </div>
      </div>
    } @else {
      <div class="not-found container">
        <span class="material-icons">person_off</span>
        <h2>Không tìm thấy người dùng</h2>
        <a routerLink="/" class="btn btn-primary">Về trang chủ</a>
      </div>
    }

    <!-- Edit Profile Modal -->
    @if (showEditModal()) {
      <div class="modal-overlay" (click)="closeEditModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>Chỉnh sửa hồ sơ</h2>
            <button class="close-btn" (click)="closeEditModal()">
              <span class="material-icons">close</span>
            </button>
          </div>
          
          <div class="modal-body">
            <!-- Avatar Upload -->
            <div class="form-group">
              <label>Ảnh đại diện</label>
              <div class="avatar-upload">
                <div class="avatar-preview">
                  @if (editAvatarPreview()) {
                    <img [src]="editAvatarPreview()" alt="Avatar preview" />
                  } @else if (user()?.avatar) {
                    <img [src]="user()!.avatar" alt="Current avatar" />
                  } @else {
                    <span class="material-icons">account_circle</span>
                  }
                </div>
                <div class="avatar-actions">
                  <input 
                    type="file" 
                    id="avatarInput" 
                    accept="image/*" 
                    (change)="onAvatarSelected($event)"
                    hidden
                  />
                  <label for="avatarInput" class="btn btn-outline">
                    <span class="material-icons">photo_camera</span>
                    Chọn ảnh
                  </label>
                  @if (editAvatarPreview()) {
                    <button class="btn btn-text" (click)="removeAvatarPreview()">
                      <span class="material-icons">delete</span>
                      Xóa
                    </button>
                  }
                </div>
              </div>
            </div>

            <!-- Bio Input -->
            <div class="form-group">
              <label for="bioInput">Tiểu sử</label>
              <textarea
                id="bioInput"
                [(ngModel)]="editBio"
                placeholder="Viết vài dòng về bạn..."
                rows="4"
                maxlength="255"
              ></textarea>
              <div class="char-count">{{ editBio.length }}/255</div>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn btn-outline" (click)="closeEditModal()" [disabled]="saving()">
              Hủy
            </button>
            <button class="btn btn-primary" (click)="saveProfile()" [disabled]="saving()">
              @if (saving()) {
                <span class="material-icons spin">sync</span>
                Đang lưu...
              } @else {
                <span class="material-icons">save</span>
                Lưu thay đổi
              }
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .profile-header {
        background: linear-gradient(135deg, var(--primary-color) 0%, #ff8c5a 100%);
        padding: 48px 0;
        color: white;

        .container {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }
      }

      .profile-info {
        display: flex;
        gap: 32px;
        align-items: center;
      }

      .avatar {
        width: 150px;
        height: 150px;
        border-radius: 50%;
        overflow: hidden;
        background: rgba(255, 255, 255, 0.2);
        display: flex;
        align-items: center;
        justify-content: center;
        border: 4px solid rgba(255, 255, 255, 0.3);

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .material-icons {
          font-size: 100px;
          color: rgba(255, 255, 255, 0.8);
        }
      }

      .info {
        h1 {
          font-size: 32px;
          font-weight: 700;
          margin-bottom: 8px;
        }

        .bio {
          font-size: 16px;
          opacity: 0.9;
          margin-bottom: 16px;
          max-width: 400px;
        }
      }

      .stats {
        display: flex;
        gap: 32px;
        margin-bottom: 16px;

        .stat {
          text-align: center;

          .value {
            display: block;
            font-size: 24px;
            font-weight: 700;
          }

          .label {
            font-size: 13px;
            opacity: 0.8;
          }
        }
      }

      .join-date {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        opacity: 0.8;

        .material-icons {
          font-size: 18px;
        }
      }

      .profile-actions {
        display: flex;
        gap: 12px;

        .btn-outline {
          border-color: white;
          color: white;

          &:hover {
            background: white;
            color: var(--primary-color);
          }
        }

        .btn-message {
          background: rgba(255, 255, 255, 0.2);
          color: white;
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          border-radius: 8px;
          font-weight: 500;
          transition: all 0.2s;

          &:hover {
            background: white;
            color: var(--primary-color);
          }

          .material-icons {
            font-size: 18px;
          }
        }

        .btn-icon {
          background: rgba(255, 255, 255, 0.2);
          color: white;
          width: 40px;
          height: 40px;
          padding: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;

          &:hover {
            background: rgba(255, 255, 255, 0.3);
          }
        }

        .dropdown {
          position: relative;
          z-index: 101;
        }

        .dropdown-menu {
          position: absolute;
          top: 100%;
          right: 0;
          background: white;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          padding: 8px 0;
          min-width: 180px;
          z-index: 100;
          margin-top: 4px;
        }

        .dropdown-item {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 10px 16px;
          border: none;
          background: none;
          cursor: pointer;
          font-size: 14px;
          color: var(--text-color);
          transition: background 0.2s;
          text-align: left;

          &:hover {
            background: var(--bg-color);
          }

          .material-icons {
            font-size: 20px;
            color: var(--text-light);
          }
        }
      }

      .profile-content {
        padding: 48px 0;

        h2 {
          font-size: 24px;
          font-weight: 600;
          margin-bottom: 24px;
        }
      }

      .posts-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 24px;
      }

      .post-card-wrapper {
        position: relative;
      }

      .post-status-badge {
        position: absolute;
        top: 10px;
        left: 10px;
        z-index: 10;
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 6px 12px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: 500;

        &.pending {
          background: rgba(255, 152, 0, 0.9);
          color: white;
        }

        &.rejected {
          background: rgba(244, 67, 54, 0.9);
          color: white;
        }

        .material-icons {
          font-size: 16px;
        }
      }

      .post-actions {
        position: absolute;
        top: 10px;
        right: 10px;
        z-index: 10;
        display: flex;
        gap: 8px;
      }

      .edit-post-btn,
      .delete-post-btn {
        width: 36px;
        height: 36px;
        background: rgba(0, 0, 0, 0.6);
        color: white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
        border: none;
        cursor: pointer;

        .material-icons {
          font-size: 20px;
        }
      }

      .edit-post-btn:hover {
        background: var(--primary-color);
      }

      .delete-post-btn:hover {
        background: #dc3545;
      }

      .empty-posts {
        text-align: center;
        padding: 64px;
        background: white;
        border-radius: 16px;

        .material-icons {
          font-size: 64px;
          color: var(--text-light);
          margin-bottom: 16px;
        }

        h3 {
          margin-bottom: 8px;
        }

        p {
          color: var(--text-light);
          margin-bottom: 24px;
        }
      }

      .not-found {
        text-align: center;
        padding: 80px 16px;

        .material-icons {
          font-size: 80px;
          color: var(--text-light);
          margin-bottom: 24px;
        }

        h2 {
          margin-bottom: 24px;
        }
      }

      .blocked-state {
        text-align: center;
        padding: 80px 16px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;

        .material-icons {
          font-size: 80px;
          color: var(--text-light);
        }

        h2 {
          margin-bottom: 8px;
        }

        p {
          color: var(--text-light);
          margin-bottom: 16px;
        }
      }

      @media (max-width: 768px) {
        .profile-header .container {
          flex-direction: column;
          gap: 24px;
        }

        .profile-info {
          flex-direction: column;
          text-align: center;
        }

        .avatar {
          width: 120px;
          height: 120px;
        }

        .stats {
          justify-content: center;
        }

        .join-date {
          justify-content: center;
        }
      }

      /* Modal Styles */
      .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.6);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        padding: 20px;
      }

      .modal-content {
        background: white;
        border-radius: 16px;
        width: 100%;
        max-width: 500px;
        max-height: 90vh;
        overflow-y: auto;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      }

      .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px 24px;
        border-bottom: 1px solid #eee;

        h2 {
          font-size: 20px;
          font-weight: 600;
          margin: 0;
          color: var(--text-color);
        }

        .close-btn {
          background: none;
          border: none;
          cursor: pointer;
          padding: 8px;
          border-radius: 50%;
          transition: background 0.2s;

          &:hover {
            background: var(--bg-color);
          }

          .material-icons {
            font-size: 24px;
            color: var(--text-light);
          }
        }
      }

      .modal-body {
        padding: 24px;
      }

      .form-group {
        margin-bottom: 24px;

        label {
          display: block;
          font-weight: 500;
          margin-bottom: 8px;
          color: var(--text-color);
        }

        textarea {
          width: 100%;
          padding: 12px 16px;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 14px;
          font-family: inherit;
          resize: vertical;
          transition: border-color 0.2s;

          &:focus {
            outline: none;
            border-color: var(--primary-color);
          }
        }

        .char-count {
          text-align: right;
          font-size: 12px;
          color: var(--text-light);
          margin-top: 4px;
        }
      }

      .avatar-upload {
        display: flex;
        align-items: center;
        gap: 20px;
      }

      .avatar-preview {
        width: 100px;
        height: 100px;
        border-radius: 50%;
        overflow: hidden;
        background: var(--bg-color);
        display: flex;
        align-items: center;
        justify-content: center;
        border: 3px solid #eee;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .material-icons {
          font-size: 60px;
          color: var(--text-light);
        }
      }

      .avatar-actions {
        display: flex;
        flex-direction: column;
        gap: 8px;

        .btn {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 14px;
        }

        .btn-text {
          background: none;
          border: none;
          color: var(--error-color, #dc3545);
          padding: 8px 12px;
          cursor: pointer;

          &:hover {
            background: rgba(220, 53, 69, 0.1);
            border-radius: 6px;
          }
        }
      }

      .modal-footer {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        padding: 16px 24px;
        border-top: 1px solid #eee;
        background: var(--bg-color);
        border-radius: 0 0 16px 16px;

        .btn {
          display: flex;
          align-items: center;
          gap: 6px;
        }
      }

      .spin {
        animation: spin 1s linear infinite;
      }

      @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
    `,
  ],
})
export class ProfileComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private http = inject(HttpClient);
  private postService = inject(PostService);
  private toastService = inject(ToastService);
  private userBlockService = inject(UserBlockService);
  private uploadService = inject(UploadService);
  authService = inject(AuthService);

  user = signal<User | null>(null);
  userPosts = signal<Post[]>([]);
  loading = signal(true);
  loadingPosts = signal(true);
  isFollowing = signal(false);
  isBlocked = signal(false);
  isBlockedBy = signal(false);
  showMoreMenu = signal(false);

  // Edit profile state
  showEditModal = signal(false);
  editBio = '';
  editAvatarPreview = signal<string | null>(null);
  selectedAvatarFile: File | null = null;
  saving = signal(false);

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      const id = Number(params['id']);
      if (id) {
        this.loadUser(id);
        this.loadUserPosts(id);
        if (this.authService.isLoggedIn() && !this.isOwnProfile()) {
          this.checkFollowStatus(id);
          this.checkBlockStatus(id);
        }
      }
    });
  }

  checkFollowStatus(userId: number): void {
    if (!this.authService.isLoggedIn()) return;

    this.http
      .get<{ success: boolean; data: { isFollowing: boolean } }>(
        `${environment.apiUrl}/follows/check/${userId}`
      )
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.isFollowing.set(response.data.isFollowing);
          }
        },
      });
  }

  loadUser(id: number): void {
    this.http
      .get<{ success: boolean; data: User }>(
        `${environment.apiUrl}/users/${id}`
      )
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.user.set(response.data);
          }
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
        },
      });
  }

  loadUserPosts(userId: number): void {
    const currentUser = this.authService.currentUser();
    const isOwnProfile = currentUser !== null && currentUser.id === userId;

    if (isOwnProfile) {
      // Lấy tất cả bài viết của mình (bao gồm pending, rejected)
      this.postService.getMyPosts().subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.userPosts.set(response.data.items || []);
          }
          this.loadingPosts.set(false);
        },
        error: () => {
          this.loadingPosts.set(false);
        },
      });
    } else {
      // Chỉ lấy bài viết đã approved của người khác
      this.postService.getPostsByUser(userId).subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.userPosts.set(response.data.items || []);
          }
          this.loadingPosts.set(false);
        },
        error: () => {
          this.loadingPosts.set(false);
        },
      });
    }
  }

  isOwnProfile(): boolean {
    const currentUser = this.authService.currentUser();
    const profileUser = this.user();
    return currentUser !== null && profileUser !== null && currentUser.id === profileUser.id;
  }

  toggleFollow(): void {
    if (!this.authService.isLoggedIn()) {
      this.toastService.error('Vui lòng đăng nhập để theo dõi');
      return;
    }
    if (!this.user()) return;
    if (this.isOwnProfile()) {
      this.toastService.error('Không thể tự theo dõi chính mình');
      return;
    }

    const userId = this.user()!.id;

    if (this.isFollowing()) {
      this.http.delete(`${environment.apiUrl}/follows/user/${userId}`).subscribe({
        next: () => {
          this.isFollowing.set(false);
          this.user.update((u) =>
            u ? { ...u, followerCount: (u.followerCount || 0) - 1 } : u
          );
          this.toastService.success('Đã bỏ theo dõi!');
        },
        error: (err) => {
          console.error('Unfollow error:', err);
          this.toastService.error('Không thể bỏ theo dõi: ' + (err.error?.message || err.message));
        }
      });
    } else {
      this.http.post(`${environment.apiUrl}/follows`, { followingId: userId }).subscribe({
        next: () => {
          this.isFollowing.set(true);
          this.user.update((u) =>
            u ? { ...u, followerCount: (u.followerCount || 0) + 1 } : u
          );
          this.toastService.success('Đã theo dõi!');
        },
        error: (err) => {
          console.error('Follow error:', err);
          this.toastService.error('Không thể theo dõi: ' + (err.error?.message || err.message));
        }
      });
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.showMoreMenu()) {
      this.showMoreMenu.set(false);
    }
  }

  toggleMoreMenu(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.showMoreMenu.update(v => !v);
  }

  blockUser(): void {
    const userId = this.user()?.id;
    if (!userId) return;

    this.userBlockService.blockUser(userId).subscribe({
      next: (response) => {
        if (response.success) {
          this.isBlocked.set(true);
          this.isFollowing.set(false);
          this.showMoreMenu.set(false);
          this.toastService.success(response.message || 'Đã chặn người dùng');
        }
      },
      error: (error) => {
        this.toastService.error(error.error?.message || 'Không thể chặn người dùng');
      },
    });
  }

  unblockUser(): void {
    const userId = this.user()?.id;
    if (!userId) return;

    this.userBlockService.unblockUser(userId).subscribe({
      next: (response) => {
        if (response.success) {
          this.isBlocked.set(false);
          this.showMoreMenu.set(false);
          this.toastService.success(response.message || 'Đã bỏ chặn người dùng');
        }
      },
      error: (error) => {
        this.toastService.error(error.error?.message || 'Không thể bỏ chặn');
      },
    });
  }

  checkBlockStatus(userId: number): void {
    this.userBlockService.checkBlockStatus(userId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.isBlocked.set(response.data.isBlocked);
          this.isBlockedBy.set(response.data.isBlockedBy);
        }
      },
    });
  }

  // Delete Post Method
  deletePost(post: Post): void {
    if (!confirm(`Bạn có chắc chắn muốn xóa bài viết "${post.title}"? Hành động này không thể hoàn tác.`)) {
      return;
    }

    this.postService.deletePost(post.id).subscribe({
      next: (response) => {
        // Remove post from local list
        this.userPosts.update(posts => posts.filter(p => p.id !== post.id));
        this.toastService.success('Đã xóa bài viết thành công!');
      },
      error: (error) => {
        console.error('Delete post error:', error);
        this.toastService.error(error.error?.message || 'Không thể xóa bài viết');
      }
    });
  }

  // Edit Profile Methods
  openEditModal(): void {
    this.editBio = this.user()?.bio || '';
    this.editAvatarPreview.set(null);
    this.selectedAvatarFile = null;
    this.showEditModal.set(true);
  }

  closeEditModal(): void {
    this.showEditModal.set(false);
    this.editAvatarPreview.set(null);
    this.selectedAvatarFile = null;
  }

  onAvatarSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];

      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.toastService.error('Vui lòng chọn file ảnh');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.toastService.error('Ảnh không được vượt quá 5MB');
        return;
      }

      this.selectedAvatarFile = file;

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        this.editAvatarPreview.set(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  removeAvatarPreview(): void {
    this.editAvatarPreview.set(null);
    this.selectedAvatarFile = null;
  }

  saveProfile(): void {
    const userId = this.user()?.id;
    if (!userId) return;

    this.saving.set(true);

    // If there's a new avatar, upload it first
    if (this.selectedAvatarFile) {
      this.uploadService.uploadImage(this.selectedAvatarFile).subscribe({
        next: (uploadResponse) => {
          if (uploadResponse.success && uploadResponse.url) {
            this.updateUserProfile(userId, uploadResponse.url);
          } else {
            this.saving.set(false);
            this.toastService.error('Không thể tải ảnh lên');
          }
        },
        error: (error) => {
          this.saving.set(false);
          this.toastService.error('Lỗi khi tải ảnh: ' + (error.error?.message || error.message));
        }
      });
    } else {
      // No new avatar, just update bio
      this.updateUserProfile(userId, null);
    }
  }

  private updateUserProfile(userId: number, newAvatarUrl: string | null): void {
    const updateData: { bio?: string; avatar?: string } = {
      bio: this.editBio
    };

    if (newAvatarUrl) {
      updateData.avatar = newAvatarUrl;
    }

    this.http.put<{ success: boolean; message?: string }>(
      `${environment.apiUrl}/users/${userId}`,
      updateData
    ).subscribe({
      next: (response) => {
        this.saving.set(false);
        if (response.success) {
          // Update local user state
          this.user.update(u => u ? {
            ...u,
            bio: this.editBio,
            avatar: newAvatarUrl || u.avatar
          } : u);

          // Update AuthService state (for header avatar)
          this.authService.updateUser({
            bio: this.editBio,
            avatar: newAvatarUrl || this.user()?.avatar
          });

          this.closeEditModal();
          this.toastService.success('Cập nhật hồ sơ thành công!');
        } else {
          this.toastService.error('Không thể cập nhật hồ sơ');
        }
      },
      error: (error) => {
        this.saving.set(false);
        this.toastService.error('Lỗi: ' + (error.error?.message || error.message));
      }
    });
  }
}
