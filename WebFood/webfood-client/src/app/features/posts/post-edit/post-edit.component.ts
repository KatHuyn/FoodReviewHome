import { Component, inject, signal, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PostService } from '../../../core/services/post.service';
import { CategoryService } from '../../../core/services/category.service';
import { ToastService } from '../../../core/services/toast.service';
import { AuthService } from '../../../core/services/auth.service';
import { UploadService } from '../../../core/services/upload.service';
import { Category } from '../../../core/models/category.model';
import { Post, PostSection } from '../../../core/models/post.model';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

interface StepItem {
  id: number;
  content: string;
  imageUrl?: string;
  uploading?: boolean;
}

@Component({
  selector: 'app-post-edit',
  standalone: true,
  imports: [FormsModule, LoadingComponent],
  template: `
    @if (loading()) {
      <app-loading />
    } @else if (!post()) {
      <div class="not-found container">
        <span class="material-icons">error_outline</span>
        <h2>Không tìm thấy bài viết</h2>
        <p>Bài viết không tồn tại hoặc bạn không có quyền chỉnh sửa</p>
        <a routerLink="/posts" class="btn btn-primary">Về danh sách bài viết</a>
      </div>
    } @else {
      <div class="edit-post-page">
        <div class="container">
          <div class="page-header">
            <h1>Chỉnh sửa công thức</h1>
            <p>Cập nhật nội dung công thức của bạn</p>
            <div class="notice">
              <span class="material-icons">info</span>
              <span>Sau khi chỉnh sửa, bài viết sẽ cần được admin duyệt lại trước khi hiển thị công khai.</span>
            </div>
          </div>

          <form (ngSubmit)="submitPost()" class="edit-form">
            <!-- Basic Info -->
            <section class="form-section card">
              <h2>Thông tin cơ bản</h2>

              <div class="form-group">
                <label for="title">Tiêu đề *</label>
                <input
                  type="text"
                  id="title"
                  [(ngModel)]="title"
                  name="title"
                  placeholder="VD: Phở bò Hà Nội truyền thống"
                  required
                />
              </div>

              <div class="form-group">
                <label for="description">Mô tả ngắn</label>
                <textarea
                  id="description"
                  [(ngModel)]="description"
                  name="description"
                  placeholder="Mô tả ngắn gọn về món ăn..."
                  rows="3"
                ></textarea>
              </div>

              <div class="form-group">
                <label>Ảnh bìa</label>
                <div class="image-upload-area" (click)="coverImageInput.click()" [class.has-image]="coverImagePreview">
                  @if (coverImagePreview) {
                    <img [src]="coverImagePreview" alt="Preview" class="preview-image" />
                    <button type="button" class="remove-image-btn" (click)="removeCoverImage($event)">
                      <span class="material-icons">close</span>
                    </button>
                  } @else {
                    <div class="upload-placeholder">
                      <span class="material-icons">add_photo_alternate</span>
                      <span>Nhấn để chọn ảnh bìa</span>
                      <small>Hỗ trợ: JPG, PNG, GIF, WebP (tối đa 5MB)</small>
                    </div>
                  }
                  @if (uploadingCover()) {
                    <div class="upload-overlay">
                      <div class="spinner"></div>
                      <span>Đang tải...</span>
                    </div>
                  }
                </div>
                <input
                  type="file"
                  #coverImageInput
                  accept="image/*"
                  (change)="onCoverImageSelected($event)"
                  style="display: none"
                />
              </div>

              <div class="form-group">
                <label>Video hướng dẫn (tùy chọn)</label>
                <div class="video-upload-area" (click)="videoInput.click()" [class.has-video]="videoPreview">
                  @if (videoPreview) {
                    <div class="video-preview-container">
                      <video [src]="videoPreview" controls class="preview-video"></video>
                      <button type="button" class="remove-video-btn" (click)="removeVideo($event)">
                        <span class="material-icons">close</span>
                      </button>
                    </div>
                  } @else {
                    <div class="upload-placeholder">
                      <span class="material-icons">videocam</span>
                      <span>Nhấn để chọn video</span>
                      <small>Hỗ trợ: MP4, WebM, MOV (tối đa 100MB)</small>
                    </div>
                  }
                  @if (uploadingVideo()) {
                    <div class="upload-overlay">
                      <div class="spinner"></div>
                      <span>Đang tải video...</span>
                    </div>
                  }
                </div>
                <input
                  type="file"
                  #videoInput
                  accept="video/mp4,video/webm,video/quicktime,video/x-msvideo"
                  (change)="onVideoSelected($event)"
                  style="display: none"
                />
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="category">Danh mục</label>
                  <select id="category" [(ngModel)]="categoryId" name="category">
                    <option [value]="null">-- Chọn danh mục --</option>
                    @for (cat of categories(); track cat.id) {
                      <option [value]="cat.id">{{ cat.name }}</option>
                    }
                  </select>
                </div>

                <div class="form-group">
                  <label for="difficulty">Độ khó</label>
                  <select id="difficulty" [(ngModel)]="difficulty" name="difficulty">
                    <option value="">-- Chọn độ khó --</option>
                    <option value="easy">Dễ</option>
                    <option value="medium">Trung bình</option>
                    <option value="hard">Khó</option>
                  </select>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="cookingTime">Thời gian nấu (phút)</label>
                  <input
                    type="number"
                    id="cookingTime"
                    [(ngModel)]="cookingTime"
                    name="cookingTime"
                    placeholder="30"
                    min="1"
                  />
                </div>

                <div class="form-group">
                  <label for="servings">Khẩu phần (người)</label>
                  <input
                    type="number"
                    id="servings"
                    [(ngModel)]="servings"
                    name="servings"
                    placeholder="4"
                    min="1"
                  />
                </div>
              </div>
            </section>

            <!-- Ingredients -->
            <section class="form-section card">
              <h2>Nguyên liệu</h2>
              <div class="form-group">
                <textarea
                  [(ngModel)]="ingredients"
                  name="ingredients"
                  placeholder="Liệt kê các nguyên liệu, mỗi nguyên liệu một dòng:&#10;- 500g thịt bò&#10;- 1 củ hành tây&#10;- 2 thìa dầu ăn"
                  rows="8"
                ></textarea>
              </div>
            </section>

            <!-- Steps -->
            <section class="form-section card">
              <h2>Các bước thực hiện</h2>
              
              @for (step of steps; track step.id; let i = $index) {
                <div class="step-item">
                  <div class="step-header">
                    <span class="step-number">Bước {{ i + 1 }}</span>
                    @if (steps.length > 1) {
                      <button type="button" class="btn-remove-step" (click)="removeStep(i)">
                        <span class="material-icons">delete</span>
                      </button>
                    }
                  </div>
                  
                  <div class="form-group">
                    <textarea
                      [(ngModel)]="step.content"
                      [name]="'step-content-' + step.id"
                      placeholder="Mô tả chi tiết bước này..."
                      rows="3"
                    ></textarea>
                  </div>

                  <div class="step-image-upload">
                    @if (step.imageUrl) {
                      <div class="step-image-preview">
                        <img [src]="step.imageUrl" alt="Bước {{ i + 1 }}" />
                        <button type="button" class="remove-step-image" (click)="removeStepImage(i)">
                          <span class="material-icons">close</span>
                        </button>
                      </div>
                    } @else {
                      <label class="step-image-placeholder" [for]="'step-image-' + step.id">
                        @if (step.uploading) {
                          <div class="spinner-small"></div>
                          <span>Đang tải...</span>
                        } @else {
                          <span class="material-icons">add_photo_alternate</span>
                          <span>Thêm ảnh cho bước này</span>
                        }
                      </label>
                    }
                    <input
                      type="file"
                      [id]="'step-image-' + step.id"
                      accept="image/*"
                      (change)="onStepImageSelected($event, i)"
                      style="display: none"
                    />
                  </div>
                </div>
              }
              
              <button type="button" class="btn btn-outline add-step-btn" (click)="addStep()">
                <span class="material-icons">add</span>
                Thêm bước
              </button>
            </section>

            <!-- Submit -->
            <div class="form-actions">
              <button type="button" class="btn btn-outline" (click)="cancel()">Hủy</button>
              <button
                type="submit"
                class="btn btn-primary"
                [disabled]="submitting() || !isValid()"
              >
                @if (submitting()) {
                  <span class="spinner-small"></span>
                  Đang lưu...
                } @else {
                  Lưu thay đổi
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .edit-post-page {
        padding: 32px 0;
        background: var(--bg-color);
        min-height: calc(100vh - 70px);
      }

      .page-header {
        margin-bottom: 32px;

        h1 {
          font-size: 32px;
          font-weight: 700;
          margin-bottom: 8px;
        }

        p {
          color: var(--text-light);
          margin-bottom: 16px;
        }

        .notice {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 16px;
          background: rgba(255, 152, 0, 0.1);
          border: 1px solid rgba(255, 152, 0, 0.3);
          border-radius: 8px;
          color: #f57c00;
          font-size: 14px;

          .material-icons {
            font-size: 20px;
          }
        }
      }

      .edit-form {
        max-width: 800px;
      }

      .form-section {
        padding: 24px;
        margin-bottom: 24px;

        h2 {
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 20px;
          padding-bottom: 12px;
          border-bottom: 1px solid var(--border-color);
        }
      }

      .form-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 16px;
      }

      .form-group {
        margin-bottom: 16px;

        label {
          display: block;
          font-weight: 500;
          margin-bottom: 6px;
        }

        input,
        textarea,
        select {
          width: 100%;
          padding: 12px;
          border: 1px solid var(--border-color);
          border-radius: 8px;
          font-size: 14px;

          &:focus {
            outline: none;
            border-color: var(--primary-color);
          }
        }

        textarea {
          resize: vertical;
          font-family: inherit;
        }
      }

      /* Image Upload Area */
      .image-upload-area {
        position: relative;
        border: 2px dashed var(--border-color);
        border-radius: 12px;
        min-height: 200px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s;
        overflow: hidden;

        &:hover {
          border-color: var(--primary-color);
          background: rgba(255, 107, 53, 0.05);
        }

        &.has-image {
          border-style: solid;
        }

        .preview-image {
          width: 100%;
          height: 100%;
          max-height: 300px;
          object-fit: cover;
        }

        .remove-image-btn {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(0, 0, 0, 0.6);
          color: white;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;

          &:hover {
            background: rgba(0, 0, 0, 0.8);
          }
        }
      }

      .upload-placeholder {
        text-align: center;
        color: var(--text-light);

        .material-icons {
          font-size: 48px;
          display: block;
          margin-bottom: 8px;
          color: var(--primary-color);
        }

        span {
          display: block;
          font-size: 14px;
        }

        small {
          font-size: 12px;
          opacity: 0.7;
        }
      }

      .upload-overlay {
        position: absolute;
        inset: 0;
        background: rgba(255, 255, 255, 0.9);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 8px;
      }

      /* Steps */
      .step-item {
        background: var(--bg-color);
        border-radius: 12px;
        padding: 20px;
        margin-bottom: 16px;
        border: 1px solid var(--border-color);
      }

      .step-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
      }

      .step-number {
        font-weight: 600;
        font-size: 16px;
        color: var(--primary-color);
      }

      .btn-remove-step {
        background: none;
        border: none;
        color: var(--error-color);
        cursor: pointer;
        padding: 4px;
        border-radius: 4px;

        &:hover {
          background: rgba(244, 67, 54, 0.1);
        }
      }

      .step-image-upload {
        margin-top: 12px;
      }

      .step-image-preview {
        position: relative;
        border-radius: 8px;
        overflow: hidden;
        max-width: 300px;

        img {
          width: 100%;
          height: auto;
        }

        .remove-step-image {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: rgba(0, 0, 0, 0.6);
          color: white;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;

          .material-icons {
            font-size: 18px;
          }
        }
      }

      .step-image-placeholder {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 12px 16px;
        border: 1px dashed var(--border-color);
        border-radius: 8px;
        cursor: pointer;
        color: var(--text-light);
        transition: all 0.2s;

        &:hover {
          border-color: var(--primary-color);
          color: var(--primary-color);
        }

        .material-icons {
          font-size: 24px;
        }
      }

      .add-step-btn {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 12px;
      }

      .form-actions {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        padding-top: 16px;
      }

      /* Video Upload Area */
      .video-upload-area {
        position: relative;
        border: 2px dashed var(--border-color);
        border-radius: 12px;
        min-height: 200px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s;
        overflow: hidden;

        &:hover {
          border-color: var(--primary-color);
          background: rgba(255, 107, 53, 0.05);
        }

        &.has-video {
          border-style: solid;
        }
      }

      .video-preview-container {
        position: relative;
        width: 100%;

        .preview-video {
          width: 100%;
          max-height: 300px;
          border-radius: 8px;
        }

        .remove-video-btn {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(0, 0, 0, 0.6);
          color: white;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;

          &:hover {
            background: rgba(0, 0, 0, 0.8);
          }
        }
      }

      .spinner {
        width: 32px;
        height: 32px;
        border: 3px solid rgba(255, 107, 53, 0.3);
        border-top-color: var(--primary-color);
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
      }

      .spinner-small {
        width: 16px;
        height: 16px;
        border: 2px solid rgba(255, 107, 53, 0.3);
        border-top-color: var(--primary-color);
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

      .not-found {
        text-align: center;
        padding: 80px 16px;

        .material-icons {
          font-size: 80px;
          color: var(--text-light);
          margin-bottom: 24px;
        }

        h2 {
          margin-bottom: 12px;
        }

        p {
          color: var(--text-light);
          margin-bottom: 24px;
        }
      }

      @media (max-width: 576px) {
        .form-row {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class PostEditComponent implements OnInit {
  private postService = inject(PostService);
  private categoryService = inject(CategoryService);
  private toastService = inject(ToastService);
  private authService = inject(AuthService);
  private uploadService = inject(UploadService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  categories = signal<Category[]>([]);
  loading = signal(true);
  submitting = signal(false);
  uploadingCover = signal(false);
  uploadingVideo = signal(false);
  post = signal<Post | null>(null);

  // Form fields
  title = '';
  description = '';
  coverImage = '';
  coverImagePreview = '';
  videoUrl = '';
  videoPreview = '';
  categoryId: number | null = null;
  difficulty = '';
  cookingTime: number | null = null;
  servings: number | null = null;
  ingredients = '';

  // Steps with images
  steps: StepItem[] = [{ id: 1, content: '' }];
  private stepIdCounter = 2;

  ngOnInit(): void {
    this.loadCategories();

    this.route.params.subscribe(params => {
      const postId = Number(params['id']);
      if (postId) {
        this.loadPost(postId);
      }
    });
  }

  loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (response) => {
        if (response.success) {
          this.categories.set(response.data);
        }
      },
    });
  }

  loadPost(id: number): void {
    this.loading.set(true);
    this.postService.getPost(id).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          const post = response.data;

          // Check if current user is the owner
          const currentUser = this.authService.currentUser();
          if (!currentUser || currentUser.id !== post.userId) {
            this.toastService.error('Bạn không có quyền chỉnh sửa bài viết này');
            this.router.navigate(['/posts', id]);
            return;
          }

          this.post.set(post);
          this.populateForm(post);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  populateForm(post: Post): void {
    this.title = post.title || '';
    this.description = post.description || '';
    this.coverImage = post.coverImage || '';
    this.coverImagePreview = post.coverImage || '';
    this.videoUrl = post.videoUrl || '';
    this.videoPreview = post.videoUrl || '';
    this.categoryId = post.categoryId || null;
    this.difficulty = post.difficulty || '';
    this.cookingTime = post.cookingTime || null;
    this.servings = post.servings || null;

    // Parse sections to populate ingredients and steps
    if (post.sections && post.sections.length > 0) {
      // Find ingredients section
      const ingredientsSection = post.sections.find(s => s.type === 'ingredients');
      if (ingredientsSection) {
        this.ingredients = ingredientsSection.content || '';
      }

      // Find steps sections
      const stepsSections = post.sections.filter(s => s.type === 'steps' || s.type === 'instructions');
      if (stepsSections.length > 0) {
        this.steps = stepsSections.map((section, index) => {
          // Extract content without "Bước X: " prefix
          let content = section.content || '';
          const match = content.match(/^Bước\s*\d+\s*[:：.]\s*(.+)/i);
          if (match) {
            content = match[1];
          }

          // Find associated image
          const nextSection = post.sections?.find((s, i) =>
            i > post.sections!.indexOf(section) && s.type === 'image'
          );

          return {
            id: index + 1,
            content: content,
            imageUrl: nextSection?.imageUrl,
          };
        });
        this.stepIdCounter = this.steps.length + 1;
      }
    }
  }

  // Cover image handling
  onCoverImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];

      // Preview locally
      const reader = new FileReader();
      reader.onload = (e) => {
        this.coverImagePreview = e.target?.result as string;
      };
      reader.readAsDataURL(file);

      // Upload to server
      this.uploadingCover.set(true);
      this.uploadService.uploadImage(file).subscribe({
        next: (response) => {
          if (response.success) {
            this.coverImage = response.url;
            this.toastService.success('Tải ảnh bìa thành công');
          }
          this.uploadingCover.set(false);
        },
        error: (error) => {
          this.toastService.error(error.error?.message || 'Không thể tải ảnh');
          this.uploadingCover.set(false);
          this.coverImagePreview = '';
        },
      });
    }
  }

  removeCoverImage(event: Event): void {
    event.stopPropagation();
    this.coverImage = '';
    this.coverImagePreview = '';
  }

  // Video handling
  onVideoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];

      // Validate file size (max 100MB)
      if (file.size > 100 * 1024 * 1024) {
        this.toastService.error('Video quá lớn. Kích thước tối đa là 100MB');
        return;
      }

      // Preview locally
      this.videoPreview = URL.createObjectURL(file);

      // Upload to server
      this.uploadingVideo.set(true);
      this.uploadService.uploadVideo(file).subscribe({
        next: (response) => {
          if (response.success) {
            this.videoUrl = response.url;
            this.toastService.success('Tải video thành công');
          }
          this.uploadingVideo.set(false);
        },
        error: (error) => {
          this.toastService.error(error.error?.message || 'Không thể tải video');
          this.uploadingVideo.set(false);
          this.videoPreview = '';
        },
      });
    }
  }

  removeVideo(event: Event): void {
    event.stopPropagation();
    this.videoUrl = '';
    this.videoPreview = '';
  }

  // Step management
  addStep(): void {
    this.steps.push({ id: this.stepIdCounter++, content: '' });
  }

  removeStep(index: number): void {
    if (this.steps.length > 1) {
      this.steps.splice(index, 1);
    }
  }

  onStepImageSelected(event: Event, stepIndex: number): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const step = this.steps[stepIndex];

      // Preview locally first
      const reader = new FileReader();
      reader.onload = (e) => {
        step.imageUrl = e.target?.result as string;
      };
      reader.readAsDataURL(file);

      // Upload to server
      step.uploading = true;
      this.uploadService.uploadImage(file).subscribe({
        next: (response) => {
          if (response.success) {
            step.imageUrl = response.url;
            this.toastService.success('Tải ảnh thành công');
          }
          step.uploading = false;
        },
        error: (error) => {
          this.toastService.error(error.error?.message || 'Không thể tải ảnh');
          step.uploading = false;
          step.imageUrl = '';
        },
      });
    }
  }

  removeStepImage(stepIndex: number): void {
    this.steps[stepIndex].imageUrl = '';
  }

  isValid(): boolean {
    return this.title.trim().length > 0;
  }

  submitPost(): void {
    if (!this.isValid() || !this.post()) {
      this.toastService.warning('Vui lòng nhập tiêu đề');
      return;
    }

    this.submitting.set(true);

    const sections: PostSection[] = [];
    let order = 0;

    // Add ingredients section
    if (this.ingredients.trim()) {
      sections.push({
        type: 'ingredients',
        content: this.ingredients.trim(),
        order: order++,
      });
    }

    // Add steps sections (each step is a separate section, can have image)
    this.steps.forEach((step, index) => {
      if (step.content.trim()) {
        // Add text section for step with step number
        sections.push({
          type: 'steps',
          content: `Bước ${index + 1}: ${step.content.trim()}`,
          order: order++,
        });

        // Add image section if step has image
        if (step.imageUrl) {
          sections.push({
            type: 'image',
            imageUrl: step.imageUrl,
            imageCaption: `Hình ảnh bước ${index + 1}`,
            order: order++,
          });
        }
      }
    });

    const postData = {
      title: this.title.trim(),
      description: this.description.trim() || undefined,
      coverImage: this.coverImage || undefined,
      videoUrl: this.videoUrl, // Luôn gửi videoUrl kể cả khi rỗng
      categoryId: this.categoryId || undefined,
      difficulty: this.difficulty || undefined,
      cookingTime: this.cookingTime || undefined,
      servings: this.servings || undefined,
      sections,
    };

    this.postService.updatePost(this.post()!.id, postData).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.success('Cập nhật bài viết thành công! Bài viết đang chờ duyệt lại.');
          this.router.navigate(['/posts', this.post()!.id]);
        } else {
          this.toastService.error('Không thể cập nhật bài viết');
        }
        this.submitting.set(false);
      },
      error: (error) => {
        this.toastService.error(error.error?.message || 'Không thể cập nhật bài viết');
        this.submitting.set(false);
      },
    });
  }

  cancel(): void {
    if (this.post()) {
      this.router.navigate(['/posts', this.post()!.id]);
    } else {
      this.router.navigate(['/posts']);
    }
  }
}
