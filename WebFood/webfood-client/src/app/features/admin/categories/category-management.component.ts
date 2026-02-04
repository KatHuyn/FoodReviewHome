import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../core/services/admin.service';

interface Category {
  id: number;
  name: string;
  description?: string;
  imageUrl?: string;
  postCount?: number;
}

@Component({
  selector: 'app-category-management',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="category-management">
      <div class="toolbar">
        <h2>Quản lý danh mục</h2>
        <button class="btn-add" (click)="openCreateModal()">
          <span class="material-icons">add</span>
          Thêm danh mục
        </button>
      </div>

      @if (loading()) {
        <div class="loading">
          <span class="material-icons spin">refresh</span>
          <p>Đang tải...</p>
        </div>
      } @else {
        <div class="categories-grid">
          @for (category of categories(); track category.id) {
            <div class="category-card">
              <div class="category-image">
                @if (category.imageUrl) {
                  <img [src]="category.imageUrl" alt="{{ category.name }}" />
                } @else {
                  <span class="material-icons">category</span>
                }
              </div>
              <div class="category-info">
                <h3>{{ category.name }}</h3>
                <p>{{ category.description || 'Không có mô tả' }}</p>
                <span class="post-count">{{ category.postCount || 0 }} bài viết</span>
              </div>
              <div class="category-actions">
                <button class="btn-action edit" title="Sửa" (click)="openEditModal(category)">
                  <span class="material-icons">edit</span>
                </button>
                <button class="btn-action delete" title="Xóa" (click)="confirmDelete(category)">
                  <span class="material-icons">delete</span>
                </button>
              </div>
            </div>
          } @empty {
            <div class="empty">
              <span class="material-icons">folder_off</span>
              <p>Chưa có danh mục nào</p>
            </div>
          }
        </div>
      }

      <!-- Create/Edit Modal -->
      @if (showModal()) {
        <div class="modal-overlay" (click)="closeModal()">
          <div class="modal" (click)="$event.stopPropagation()">
            <h3>{{ isEditing() ? 'Sửa danh mục' : 'Thêm danh mục' }}</h3>
            <form (ngSubmit)="saveCategory()">
              <div class="form-group">
                <label>Tên danh mục *</label>
                <input 
                  type="text" 
                  [(ngModel)]="formData.name" 
                  name="name"
                  placeholder="Nhập tên danh mục"
                  required
                />
              </div>
              <div class="form-group">
                <label>Mô tả</label>
                <textarea 
                  [(ngModel)]="formData.description" 
                  name="description"
                  placeholder="Nhập mô tả danh mục"
                  rows="3"
                ></textarea>
              </div>
              <div class="form-group">
                <label>URL ảnh</label>
                <input 
                  type="text" 
                  [(ngModel)]="formData.imageUrl" 
                  name="imageUrl"
                  placeholder="https://example.com/image.jpg"
                />
              </div>
              <div class="modal-actions">
                <button type="button" class="btn-cancel" (click)="closeModal()">Hủy</button>
                <button type="submit" class="btn-confirm" [disabled]="!formData.name">
                  {{ isEditing() ? 'Cập nhật' : 'Tạo mới' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Delete Modal -->
      @if (showDeleteModal()) {
        <div class="modal-overlay" (click)="closeDeleteModal()">
          <div class="modal" (click)="$event.stopPropagation()">
            <h3>Xác nhận xóa</h3>
            <p>Bạn có chắc muốn xóa danh mục: <strong>{{ selectedCategory()?.name }}</strong>?</p>
            <p class="warning">Các bài viết trong danh mục này sẽ không còn thuộc danh mục nào!</p>
            <div class="modal-actions">
              <button class="btn-cancel" (click)="closeDeleteModal()">Hủy</button>
              <button class="btn-delete" (click)="deleteCategory()">Xóa</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .category-management {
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
    }

    .toolbar h2 {
      margin: 0;
      color: #1a1a2e;
      font-size: 20px;
    }

    .btn-add {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 20px;
      background: #ff6b35;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.2s;
    }

    .btn-add:hover {
      background: #e55a2b;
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

    .categories-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 24px;
    }

    .category-card {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .category-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    }

    .category-image {
      height: 120px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .category-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .category-image .material-icons {
      font-size: 48px;
      color: white;
      opacity: 0.8;
    }

    .category-info {
      padding: 16px;
    }

    .category-info h3 {
      margin: 0 0 8px;
      color: #1a1a2e;
      font-size: 18px;
    }

    .category-info p {
      margin: 0 0 12px;
      color: #666;
      font-size: 14px;
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .post-count {
      display: inline-block;
      padding: 4px 12px;
      background: #f0f0f0;
      border-radius: 20px;
      font-size: 12px;
      color: #666;
    }

    .category-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      padding: 12px 16px;
      border-top: 1px solid #eee;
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

    .btn-action.edit {
      background: #e3f2fd;
      color: #1976d2;
    }

    .btn-action.edit:hover {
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
      grid-column: 1 / -1;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 64px;
      color: #666;
      background: white;
      border-radius: 12px;
    }

    .empty .material-icons {
      font-size: 64px;
      margin-bottom: 16px;
      opacity: 0.5;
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
      max-width: 450px;
      animation: slideUp 0.3s ease;
    }

    @keyframes slideUp {
      from { transform: translateY(20px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }

    .modal h3 {
      margin: 0 0 24px;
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

    .form-group input,
    .form-group textarea {
      width: 100%;
      padding: 12px;
      border: 1px solid #ddd;
      border-radius: 8px;
      font-size: 14px;
      transition: border-color 0.2s;
    }

    .form-group input:focus,
    .form-group textarea:focus {
      outline: none;
      border-color: #ff6b35;
    }

    .form-group textarea {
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

    .btn-confirm:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-delete {
      background: #c62828;
      color: white;
    }
  `]
})
export class CategoryManagementComponent implements OnInit {
  private adminService = inject(AdminService);

  categories = signal<Category[]>([]);
  loading = signal(true);

  showModal = signal(false);
  showDeleteModal = signal(false);
  isEditing = signal(false);
  selectedCategory = signal<Category | null>(null);

  formData = {
    name: '',
    description: '',
    imageUrl: ''
  };

  ngOnInit() {
    this.loadCategories();
  }

  loadCategories() {
    this.loading.set(true);
    this.adminService.getCategories().subscribe({
      next: (res) => {
        if (res.success) {
          this.categories.set(res.data);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  openCreateModal() {
    this.isEditing.set(false);
    this.formData = { name: '', description: '', imageUrl: '' };
    this.showModal.set(true);
  }

  openEditModal(category: Category) {
    this.isEditing.set(true);
    this.selectedCategory.set(category);
    this.formData = {
      name: category.name,
      description: category.description || '',
      imageUrl: category.imageUrl || ''
    };
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
    this.selectedCategory.set(null);
  }

  saveCategory() {
    if (!this.formData.name) return;

    const data = {
      name: this.formData.name,
      description: this.formData.description || undefined,
      imageUrl: this.formData.imageUrl || undefined
    };

    if (this.isEditing()) {
      const category = this.selectedCategory();
      if (!category) return;

      this.adminService.updateCategory(category.id, data).subscribe({
        next: (res) => {
          if (res.success) {
            this.loadCategories();
            this.closeModal();
          }
        }
      });
    } else {
      this.adminService.createCategory(data).subscribe({
        next: (res) => {
          if (res.success) {
            this.loadCategories();
            this.closeModal();
          }
        }
      });
    }
  }

  confirmDelete(category: Category) {
    this.selectedCategory.set(category);
    this.showDeleteModal.set(true);
  }

  closeDeleteModal() {
    this.showDeleteModal.set(false);
    this.selectedCategory.set(null);
  }

  deleteCategory() {
    const category = this.selectedCategory();
    if (!category) return;

    this.adminService.deleteCategory(category.id).subscribe({
      next: (res) => {
        if (res.success) {
          this.loadCategories();
          this.closeDeleteModal();
        }
      }
    });
  }
}
