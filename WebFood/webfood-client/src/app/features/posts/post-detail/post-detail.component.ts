import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PostService } from '../../../core/services/post.service';
import { CommentService } from '../../../core/services/comment.service';
import { LikeService } from '../../../core/services/like.service';
import { FavoriteService } from '../../../core/services/favorite.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { ReportService } from '../../../core/services/report.service';
import { Post } from '../../../core/models/post.model';
import { Comment } from '../../../core/models/comment.model';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { DatePipe } from '@angular/common';
import { HostListener } from '@angular/core';

@Component({
  selector: 'app-post-detail',
  standalone: true,
  imports: [RouterLink, FormsModule, LoadingComponent, DatePipe],
  template: `
    @if (loading()) {
      <app-loading />
    } @else if (post()) {
      <div class="post-detail">
        <!-- Hero Section -->
        <div class="post-hero">
          @if (post()!.coverImage) {
            <img [src]="post()!.coverImage" [alt]="post()!.title" class="hero-image" />
          }
          <div class="hero-overlay">
            <div class="container">
              <div class="post-meta-top">
                @if (post()!.category) {
                  <a
                    [routerLink]="['/posts']"
                    [queryParams]="{ categoryId: post()!.category!.id }"
                    class="category-badge"
                  >
                    {{ post()!.category!.name }}
                  </a>
                }
                @if (post()!.difficulty) {
                  <span class="difficulty-badge" [class]="post()!.difficulty!.toLowerCase()">
                    {{ getDifficultyLabel(post()!.difficulty!) }}
                  </span>
                }
              </div>
              <h1 class="post-title">{{ post()!.title }}</h1>
              @if (post()!.description) {
                <p class="post-description">{{ post()!.description }}</p>
              }
            </div>
          </div>
        </div>

        <div class="container">
          <div class="post-content-wrapper">
            <!-- Main Content -->
            <main class="post-main">
              <!-- Author & Stats -->
              <div class="author-stats card">
                <div class="author-info">
                  <a [routerLink]="['/profile', post()!.user?.id]" class="author-avatar">
                    @if (post()!.user?.avatar) {
                      <img [src]="post()!.user!.avatar" [alt]="post()!.user!.username" />
                    } @else {
                      <span class="material-icons">account_circle</span>
                    }
                  </a>
                  <div>
                    <a [routerLink]="['/profile', post()!.user?.id]" class="author-name">
                      {{ post()!.user?.username }}
                    </a>
                    <p class="post-date">{{ post()!.createdAt | date : 'dd/MM/yyyy' }}</p>
                  </div>
                </div>
                <div class="post-stats">
                  <span class="stat">
                    <span class="material-icons">visibility</span>
                    {{ post()!.viewCount }}
                  </span>
                  <span class="stat">
                    <span class="material-icons">favorite</span>
                    {{ post()!.likeCount }}
                  </span>
                  <span class="stat">
                    <span class="material-icons">chat_bubble</span>
                    {{ post()!.commentCount }}
                  </span>
                </div>
              </div>

              <!-- Quick Info -->
              <div class="quick-info card">
                @if (post()!.cookingTime) {
                  <div class="info-item">
                    <span class="material-icons">schedule</span>
                    <div>
                      <span class="info-label">Thời gian</span>
                      <span class="info-value">{{ post()!.cookingTime }} phút</span>
                    </div>
                  </div>
                }
                @if (post()!.servings) {
                  <div class="info-item">
                    <span class="material-icons">people</span>
                    <div>
                      <span class="info-label">Khẩu phần</span>
                      <span class="info-value">{{ post()!.servings }} người</span>
                    </div>
                  </div>
                }
                @if (post()!.difficulty) {
                  <div class="info-item">
                    <span class="material-icons">signal_cellular_alt</span>
                    <div>
                      <span class="info-label">Độ khó</span>
                      <span class="info-value">{{ getDifficultyLabel(post()!.difficulty!) }}</span>
                    </div>
                  </div>
                }
              </div>

              <!-- Video Section -->
              @if (post()!.videoUrl) {
                <div class="section card video-section">
                  <h3>
                    <span class="material-icons">videocam</span>
                    Video hướng dẫn
                  </h3>
                  <div class="video-container">
                    <video [src]="post()!.videoUrl" controls class="recipe-video"></video>
                  </div>
                </div>
              }

              <!-- Ingredients Section -->
              @for (section of getIngredientsSections(); track section.id) {
                <div class="section card">
                  <div class="section-ingredients">
                    <h3>
                      <span class="material-icons">shopping_basket</span>
                      Nguyên liệu
                    </h3>
                    <div class="ingredients-content" [innerHTML]="formatIngredients(section.content)"></div>
                  </div>
                </div>
              }

              <!-- Steps Section -->
              @if (getStepsWithImages().length > 0) {
                <div class="section card">
                  <div class="section-steps">
                    <h3>
                      <span class="material-icons">format_list_numbered</span>
                      Các bước thực hiện
                    </h3>
                    <!-- Steps với khoảng cách rộng -->
                    <div class="steps-list">
                      @for (step of getStepsWithImages(); track step.order) {
                        <div class="step-item-block">
                          <span class="step-badge">{{ step.stepNumber }}</span>
                          <div class="step-content">
                            <p class="step-text">{{ step.content }}</p>
                            @if (step.imageUrl) {
                              <div class="step-image">
                                <img [src]="step.imageUrl" [alt]="'Hình bước ' + step.stepNumber" />
                              </div>
                            }
                          </div>
                        </div>
                      }
                    </div>
                  </div>
                </div>
              }

              <!-- Other Sections (text, standalone images) -->
              @for (section of getOtherSections(); track section.id) {
                <div class="section card">
                  @if (section.type === 'text') {
                    <div class="section-text" [innerHTML]="formatContent(section.content)"></div>
                  } @else if (section.type === 'image') {
                    <div class="section-image">
                      <img [src]="section.imageUrl" [alt]="section.imageCaption || 'Hình ảnh'" />
                      @if (section.imageCaption) {
                        <p class="image-caption">{{ section.imageCaption }}</p>
                      }
                    </div>
                  }
                </div>
              }

              <!-- Comments Section -->
              <section class="comments-section card">
                <h2>Bình luận ({{ getTotalCommentCount() }})</h2>

                @if (authService.isLoggedIn()) {
                  <form (ngSubmit)="submitComment()" class="comment-form">
                    <textarea
                      [(ngModel)]="newComment"
                      name="comment"
                      placeholder="Viết bình luận..."
                      rows="3"
                    ></textarea>
                    <button
                      type="submit"
                      class="btn btn-primary"
                      [disabled]="!newComment.trim() || submittingComment()"
                    >
                      Gửi bình luận
                    </button>
                  </form>
                } @else {
                  <p class="login-prompt">
                    <a routerLink="/login">Đăng nhập</a> để bình luận
                  </p>
                }

                <div class="comments-list">
                  @for (comment of comments(); track comment.id) {
                    <div class="comment">
                      <a [routerLink]="['/profile', comment.user?.id]" class="comment-avatar">
                        @if (comment.user?.avatar) {
                          <img [src]="comment.user!.avatar" [alt]="comment.user!.username" />
                        } @else {
                          <span class="material-icons">account_circle</span>
                        }
                      </a>
                      <div class="comment-content">
                        <div class="comment-header">
                          <a
                            [routerLink]="['/profile', comment.user?.id]"
                            class="comment-author"
                          >
                            {{ comment.user?.username }}
                          </a>
                          <span class="comment-date">
                            {{ comment.createdAt | date : 'dd/MM/yyyy HH:mm' }}
                          </span>
                        </div>
                        <p class="comment-text">{{ comment.content }}</p>
                        <div class="comment-actions">
                          @if (authService.isLoggedIn()) {
                            <button class="reply-btn" (click)="showReplyForm(comment.id)">
                              <span class="material-icons">reply</span>
                              Trả lời
                            </button>
                            @if (comment.user?.id !== authService.currentUser()?.id) {
                              <button class="report-comment-btn" (click)="openCommentReportModal(comment.id)">
                                <span class="material-icons">flag</span>
                                Báo cáo
                              </button>
                            }
                          }
                        </div>
                        
                        <!-- Reply Form -->
                        @if (replyingTo() === comment.id) {
                          <form (ngSubmit)="submitReply(comment.id)" class="reply-form">
                            <textarea
                              [(ngModel)]="replyContent"
                              name="reply"
                              placeholder="Viết trả lời..."
                              rows="2"
                            ></textarea>
                            <div class="reply-form-actions">
                              <button type="button" class="btn btn-secondary" (click)="cancelReply()">
                                Hủy
                              </button>
                              <button
                                type="submit"
                                class="btn btn-primary"
                                [disabled]="!replyContent.trim() || submittingReply()"
                              >
                                Gửi
                              </button>
                            </div>
                          </form>
                        }

                        <!-- Replies -->
                        @if (comment.replies && comment.replies.length > 0) {
                          <div class="replies">
                            @for (reply of comment.replies; track reply.id) {
                              <div class="comment reply">
                                <a [routerLink]="['/profile', reply.user?.id]" class="comment-avatar">
                                  @if (reply.user?.avatar) {
                                    <img [src]="reply.user!.avatar" [alt]="reply.user!.username" />
                                  } @else {
                                    <span class="material-icons">account_circle</span>
                                  }
                                </a>
                                <div class="comment-content">
                                  <div class="comment-header">
                                    <a
                                      [routerLink]="['/profile', reply.user?.id]"
                                      class="comment-author"
                                    >
                                      {{ reply.user?.username }}
                                    </a>
                                    <span class="comment-date">
                                      {{ reply.createdAt | date : 'dd/MM/yyyy HH:mm' }}
                                    </span>
                                  </div>
                                  <p class="comment-text">{{ reply.content }}</p>
                                  <div class="comment-actions">
                                    @if (authService.isLoggedIn()) {
                                      <button class="reply-btn" (click)="showReplyForm(comment.id, reply.user?.username)">
                                        <span class="material-icons">reply</span>
                                        Trả lời
                                      </button>
                                    }
                                  </div>
                                </div>
                              </div>
                            }
                          </div>
                        }
                      </div>
                    </div>
                  } @empty {
                    <p class="no-comments">Chưa có bình luận nào</p>
                  }
                </div>
              </section>
            </main>

            <!-- Sidebar -->
            <aside class="post-sidebar">
              <div class="action-buttons card">
                @if (isOwner()) {
                  <a
                    [routerLink]="['/edit-post', post()!.id]"
                    class="action-btn edit-btn"
                  >
                    <span class="material-icons">edit</span>
                    Chỉnh sửa
                  </a>
                }
                <button
                  class="action-btn"
                  [class.active]="isLiked()"
                  (click)="toggleLike()"
                >
                  <span class="material-icons">{{ isLiked() ? 'favorite' : 'favorite_border' }}</span>
                  {{ isLiked() ? 'Đã thích' : 'Thích' }}
                </button>
                <button
                  class="action-btn"
                  [class.active]="isFavorite()"
                  (click)="toggleFavorite()"
                >
                  <span class="material-icons">{{ isFavorite() ? 'bookmark' : 'bookmark_border' }}</span>
                  {{ isFavorite() ? 'Đã lưu' : 'Lưu' }}
                </button>
                
                <!-- Share Dropdown -->
                <div class="share-dropdown">
                  <button class="action-btn" (click)="toggleShareMenu($event)">
                    <span class="material-icons">share</span>
                    Chia sẻ
                  </button>
                  @if (showShareMenu()) {
                    <div class="share-menu">
                      <button class="share-option" (click)="shareToFacebook()">
                        <span class="share-icon facebook">f</span>
                        Facebook
                      </button>
                      <button class="share-option" (click)="shareToTwitter()">
                        <span class="share-icon twitter">𝕏</span>
                        Twitter/X
                      </button>
                      <button class="share-option" (click)="copyLink()">
                        <span class="material-icons">link</span>
                        Sao chép link
                      </button>
                    </div>
                  }
                </div>

                <!-- Report Button -->
                @if (!isOwner()) {
                  <button class="action-btn report-btn" (click)="openReportModal()">
                    <span class="material-icons">flag</span>
                    Báo cáo
                  </button>
                }
              </div>

              @if (post()!.user?.bio) {
                <div class="author-card card">
                  <h3>Về tác giả</h3>
                  <div class="author-profile">
                    <a [routerLink]="['/profile', post()!.user?.id]" class="author-avatar-large">
                      @if (post()!.user?.avatar) {
                        <img [src]="post()!.user!.avatar" [alt]="post()!.user!.username" />
                      } @else {
                        <span class="material-icons">account_circle</span>
                      }
                    </a>
                    <a [routerLink]="['/profile', post()!.user?.id]" class="author-name-large">
                      {{ post()!.user?.username }}
                    </a>
                    <p class="author-bio">{{ post()!.user?.bio }}</p>
                  </div>
                </div>
              }
            </aside>
          </div>
        </div>
      </div>
    } @else if (isBlocked()) {
      <div class="not-found container">
        <span class="material-icons">block</span>
        <h2>Nội dung không khả dụng</h2>
        <p>Bạn không thể xem nội dung này do cài đặt chặn.</p>
        <a routerLink="/posts" class="btn btn-primary">Xem các bài viết khác</a>
      </div>
    } @else {
      <div class="not-found container">
        <span class="material-icons">error_outline</span>
        <h2>Không tìm thấy bài viết</h2>
        <p>Bài viết không tồn tại hoặc đã bị xóa</p>
        <a routerLink="/posts" class="btn btn-primary">Xem các bài viết khác</a>
      </div>
    }

    <!-- Report Modal -->
    @if (showReportModal()) {
      <div class="modal-overlay" (click)="closeReportModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ reportType() === 'post' ? 'Báo cáo bài viết' : 'Báo cáo bình luận' }}</h3>
            <button class="close-btn" (click)="closeReportModal()">
              <span class="material-icons">close</span>
            </button>
          </div>
          <div class="modal-body">
            <p>Chọn lý do báo cáo:</p>
            <div class="report-options">
              @for (reason of reportReasons; track reason.value) {
                <label class="report-option">
                  <input
                    type="radio"
                    name="reportReason"
                    [value]="reason.value"
                    [(ngModel)]="selectedReportReason"
                  />
                  <span class="option-label">{{ reason.label }}</span>
                </label>
              }
            </div>
            <div class="form-group">
              <label>Mô tả thêm (tùy chọn):</label>
              <textarea
                [(ngModel)]="reportDescription"
                placeholder="Nhập chi tiết về vi phạm..."
                rows="3"
              ></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="closeReportModal()">Hủy</button>
            <button
              class="btn btn-danger"
              (click)="submitReport()"
              [disabled]="!selectedReportReason || submittingReport()"
            >
              {{ submittingReport() ? 'Đang gửi...' : 'Gửi báo cáo' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .post-hero {
        position: relative;
        height: 400px;
        background: linear-gradient(135deg, var(--primary-color) 0%, #ff8c5a 100%);

        .hero-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .hero-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(0, 0, 0, 0.8) 0%, rgba(0, 0, 0, 0.2) 100%);
          display: flex;
          align-items: flex-end;
          padding-bottom: 40px;
          color: white;
        }
      }

      .post-meta-top {
        display: flex;
        gap: 12px;
        margin-bottom: 16px;
      }

      .category-badge {
        background: var(--primary-color);
        color: white;
        padding: 6px 16px;
        border-radius: 20px;
        font-size: 13px;
        font-weight: 500;
      }

      .difficulty-badge {
        padding: 6px 16px;
        border-radius: 20px;
        font-size: 13px;
        font-weight: 500;

        &.easy {
          background: var(--success-color);
          color: white;
        }
        &.medium {
          background: var(--warning-color);
          color: var(--text-color);
        }
        &.hard {
          background: var(--error-color);
          color: white;
        }
      }

      .post-title {
        font-size: 40px;
        font-weight: 700;
        margin-bottom: 12px;
        line-height: 1.2;
      }

      .post-description {
        font-size: 18px;
        opacity: 0.9;
        max-width: 700px;
      }

      .post-content-wrapper {
        display: grid;
        grid-template-columns: 1fr 320px;
        gap: 32px;
        padding: 32px 0;
      }

      .author-stats {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px;
        margin-bottom: 24px;
      }

      .author-info {
        display: flex;
        align-items: center;
        gap: 12px;

        .author-avatar {
          width: 48px;
          height: 48px;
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
            font-size: 48px;
            color: var(--text-light);
          }
        }

        .author-name {
          font-weight: 600;
          color: var(--text-color);

          &:hover {
            color: var(--primary-color);
          }
        }

        .post-date {
          font-size: 13px;
          color: var(--text-light);
        }
      }

      .post-stats {
        display: flex;
        gap: 20px;

        .stat {
          display: flex;
          align-items: center;
          gap: 6px;
          color: var(--text-light);

          .material-icons {
            font-size: 20px;
          }
        }
      }

      .quick-info {
        display: flex;
        gap: 32px;
        padding: 24px;
        margin-bottom: 24px;

        .info-item {
          display: flex;
          align-items: center;
          gap: 12px;

          .material-icons {
            font-size: 28px;
            color: var(--primary-color);
          }

          .info-label {
            display: block;
            font-size: 12px;
            color: var(--text-light);
            text-transform: uppercase;
          }

          .info-value {
            font-weight: 600;
          }
        }
      }

      .section {
        padding: 24px;
        margin-bottom: 16px;
      }

      .video-section {
        h3 {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 20px;
          margin-bottom: 16px;

          .material-icons {
            color: var(--primary-color);
          }
        }

        .video-container {
          .recipe-video {
            width: 100%;
            max-height: 500px;
            border-radius: 12px;
            background: #000;
          }
        }
      }

      .section-text {
        line-height: 1.8;
        font-size: 16px;
      }

      .section-image {
        img {
          width: 100%;
          border-radius: 8px;
        }

        .image-caption {
          text-align: center;
          font-size: 14px;
          color: var(--text-light);
          margin-top: 12px;
        }
      }

      .section-ingredients,
      .section-steps {
        h3 {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 20px;
          margin-bottom: 16px;

          .material-icons {
            color: var(--primary-color);
          }
        }
      }

      .ingredients-content {
        line-height: 1.8;
        
        .ingredient-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 12px;
          padding: 12px 16px;
          background: var(--bg-color);
          border-radius: 8px;
          
          .material-icons {
            color: var(--primary-color);
            font-size: 20px;
            flex-shrink: 0;
            margin-top: 2px;
          }
        }
      }

      .steps-list {
        display: flex;
        flex-direction: column;
        gap: 40px;
        
        .step-item-block {
          display: flex;
          gap: 20px;
          padding: 28px;
          background: var(--bg-color);
          border-radius: 16px;
          border-left: 5px solid var(--primary-color);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
        }

        .step-badge {
          flex-shrink: 0;
          width: 44px;
          height: 44px;
          background: var(--primary-color);
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 18px;
        }

        .step-content {
          flex: 1;
          min-width: 0;
        }

        .step-text {
          line-height: 1.8;
          font-size: 16px;
          margin: 0 0 16px 0;
        }

        .step-image {
          img {
            max-width: 400px;
            width: 100%;
            max-height: 250px;
            border-radius: 12px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
            object-fit: cover;
          }

          .image-caption {
            font-size: 13px;
            color: var(--text-light);
            margin-top: 8px;
            font-style: italic;
          }
        }
      }

      .steps-content {
        .step-item {
          display: flex;
          gap: 16px;
          margin-bottom: 20px;
          padding: 16px;
          background: var(--bg-color);
          border-radius: 12px;
          
          .step-number {
            flex-shrink: 0;
            width: 32px;
            height: 32px;
            background: var(--primary-color);
            color: white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 600;
          }
          
          .step-text {
            flex: 1;
            line-height: 1.6;
          }
        }
        
        p {
          &:before {
            display: none;
          }
          padding-left: 0;
        }
      }

      .comments-section {
        padding: 24px;

        h2 {
          font-size: 20px;
          margin-bottom: 20px;
        }
      }

      .comment-form {
        margin-bottom: 24px;

        textarea {
          width: 100%;
          padding: 12px;
          border: 1px solid var(--border-color);
          border-radius: 8px;
          margin-bottom: 12px;
          resize: vertical;

          &:focus {
            outline: none;
            border-color: var(--primary-color);
          }
        }
      }

      .login-prompt {
        padding: 16px;
        background: var(--bg-color);
        border-radius: 8px;
        text-align: center;
        margin-bottom: 24px;

        a {
          color: var(--primary-color);
          font-weight: 500;
        }
      }

      .comments-list {
        .comment {
          display: flex;
          gap: 12px;
          padding: 16px 0;
          border-bottom: 1px solid var(--border-color);

          &:last-child {
            border-bottom: none;
          }
        }

        .comment-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          overflow: hidden;
          flex-shrink: 0;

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

        .comment-content {
          flex: 1;
        }

        .comment-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 4px;
        }

        .comment-author {
          font-weight: 600;

          &:hover {
            color: var(--primary-color);
          }
        }

        .comment-date {
          font-size: 12px;
          color: var(--text-light);
        }

        .comment-text {
          line-height: 1.5;
        }

        .comment-actions {
          margin-top: 8px;

          .reply-btn {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            padding: 4px 8px;
            font-size: 13px;
            color: var(--text-light);
            background: transparent;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            transition: all 0.2s;

            .material-icons {
              font-size: 16px;
            }

            &:hover {
              color: var(--primary-color);
              background: var(--bg-color);
            }
          }
        }

        .reply-form {
          margin-top: 12px;
          padding: 12px;
          background: var(--bg-color);
          border-radius: 8px;

          textarea {
            width: 100%;
            padding: 10px;
            border: 1px solid var(--border-color);
            border-radius: 6px;
            resize: vertical;
            font-size: 14px;

            &:focus {
              outline: none;
              border-color: var(--primary-color);
            }
          }

          .reply-form-actions {
            display: flex;
            justify-content: flex-end;
            gap: 8px;
            margin-top: 8px;

            .btn {
              padding: 6px 16px;
              font-size: 13px;
            }

            .btn-secondary {
              background: transparent;
              border: 1px solid var(--border-color);
              color: var(--text-color);

              &:hover {
                background: var(--bg-color);
              }
            }
          }
        }

        .replies {
          margin-top: 12px;
          padding-left: 16px;
          border-left: 2px solid var(--border-color);

          .comment.reply {
            padding: 12px 0;

            .comment-avatar {
              width: 32px;
              height: 32px;

              .material-icons {
                font-size: 32px;
              }
            }
          }
        }

        .no-comments {
          text-align: center;
          color: var(--text-light);
          padding: 24px;
        }
      }

      .post-sidebar {
        position: sticky;
        top: 90px;
        height: fit-content;
      }

      .action-buttons {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 16px;
        margin-bottom: 16px;
        overflow: visible; /* Ensure dropdowns are not clipped */

        .action-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 16px;
          border-radius: 8px;
          font-weight: 500;
          color: var(--text-color);
          transition: all 0.2s;

          &:hover:not(:disabled) {
            background: var(--bg-color);
          }

          &.active {
            color: var(--primary-color);
          }

          &:disabled {
            opacity: 0.5;
            cursor: not-allowed;
          }
        }

        .edit-btn {
          background: var(--primary-color);
          color: white;
          text-decoration: none;

          &:hover {
            background: var(--primary-dark);
          }
        }
      }

      .author-card {
        padding: 20px;

        h3 {
          font-size: 14px;
          text-transform: uppercase;
          color: var(--text-light);
          margin-bottom: 16px;
        }

        .author-profile {
          text-align: center;
        }

        .author-avatar-large {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          overflow: hidden;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: var(--bg-color);
          margin-bottom: 12px;

          img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }

          .material-icons {
            font-size: 80px;
            color: var(--text-light);
          }
        }

        .author-name-large {
          display: block;
          font-weight: 600;
          font-size: 18px;
          margin-bottom: 8px;

          &:hover {
            color: var(--primary-color);
          }
        }

        .author-bio {
          font-size: 14px;
          color: var(--text-light);
          line-height: 1.5;
        }
      }

      .not-found {
        text-align: center;
        padding: 80px 16px;

        .material-icons {
          font-size: 64px;
          color: var(--text-light);
          margin-bottom: 16px;
        }

        h2 {
          margin-bottom: 8px;
        }

        p {
          color: var(--text-light);
          margin-bottom: 24px;
        }
      }

      @media (max-width: 992px) {
        .post-content-wrapper {
          grid-template-columns: 1fr;
        }

        .post-sidebar {
          position: static;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 16px;

          .action-buttons,
          .author-card {
            margin-bottom: 0;
          }
        }

        .post-title {
          font-size: 28px;
        }

        .quick-info {
          flex-wrap: wrap;
        }
      }

      /* Share Dropdown */
      .share-dropdown {
        position: relative;
      }

      .share-menu {
        position: absolute;
        top: 100%;
        left: 0;
        min-width: 180px;
        background: white;
        border-radius: 8px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
        padding: 8px 0;
        z-index: 105;
        margin-top: 8px;
      }

      .share-option {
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

        &:hover {
          background: var(--bg-color);
        }

        .share-icon {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 14px;

          &.facebook {
            background: #1877f2;
            color: white;
          }

          &.twitter {
            background: #000;
            color: white;
          }
        }

        .material-icons {
          font-size: 24px;
          color: var(--text-light);
        }
      }

      /* Report Button */
      .report-btn {
        color: var(--text-light);

        &:hover {
          color: var(--error-color);
        }
      }

      /* Modal Styles */
      .modal-overlay {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.5);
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
        max-width: 480px;
        max-height: 90vh;
        overflow-y: auto;
      }

      .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px 24px;
        border-bottom: 1px solid var(--border-color);

        h3 {
          font-size: 18px;
          font-weight: 600;
          margin: 0;
        }

        .close-btn {
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px;
          color: var(--text-light);

          &:hover {
            color: var(--text-color);
          }
        }
      }

      .modal-body {
        padding: 24px;

        p {
          margin-bottom: 16px;
          font-weight: 500;
        }

        .form-group {
          margin-top: 16px;

          label {
            display: block;
            font-weight: 500;
            margin-bottom: 8px;
          }

          textarea {
            width: 100%;
            padding: 12px;
            border: 1px solid var(--border-color);
            border-radius: 8px;
            font-size: 14px;
            resize: vertical;

            &:focus {
              outline: none;
              border-color: var(--primary-color);
            }
          }
        }
      }

      .report-options {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .report-option {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px;
        border: 1px solid var(--border-color);
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.2s;

        &:hover {
          border-color: var(--primary-color);
          background: rgba(255, 107, 53, 0.05);
        }

        input[type="radio"] {
          width: 18px;
          height: 18px;
          accent-color: var(--primary-color);
        }

        &:has(input:checked) {
          border-color: var(--primary-color);
          background: rgba(255, 107, 53, 0.1);
        }
      }

      .modal-footer {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        padding: 16px 24px;
        border-top: 1px solid var(--border-color);
      }

      .btn-danger {
        background: var(--error-color);
        color: white;
        border: none;
        padding: 10px 20px;
        border-radius: 8px;
        font-weight: 500;
        cursor: pointer;

        &:hover:not(:disabled) {
          background: #d32f2f;
        }

        &:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      }
    `,
  ],
})
export class PostDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private postService = inject(PostService);
  private commentService = inject(CommentService);
  private likeService = inject(LikeService);
  private favoriteService = inject(FavoriteService);
  private toastService = inject(ToastService);
  private reportService = inject(ReportService);
  authService = inject(AuthService);

  post = signal<Post | null>(null);
  comments = signal<Comment[]>([]);
  loading = signal(true);
  isLiked = signal(false);
  isFavorite = signal(false);
  newComment = '';
  submittingComment = signal(false);
  replyingTo = signal<number | null>(null);
  replyContent = '';
  submittingReply = signal(false);

  // Share menu
  showShareMenu = signal(false);

  // Report modal
  showReportModal = signal(false);
  submittingReport = signal(false);
  reportType = signal<'post' | 'comment'>('post');
  reportTargetId = signal<number>(0);
  selectedReportReason = '';
  reportDescription = '';
  isBlocked = signal(false);
  reportReasons = [
    { value: 'spam', label: 'Spam hoặc lừa đảo' },
    { value: 'inappropriate', label: 'Nội dung không phù hợp' },
    { value: 'harassment', label: 'Quấy rối hoặc bắt nạt' },
    { value: 'copyright', label: 'Vi phạm bản quyền' },
    { value: 'misinformation', label: 'Thông tin sai lệch' },
    { value: 'other', label: 'Lý do khác' },
  ];

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      const id = Number(params['id']);
      if (id) {
        this.loadPost(id);
        this.loadComments(id);
        if (this.authService.isLoggedIn()) {
          this.checkLikeStatus(id);
          this.checkFavoriteStatus(id);
        }
      }
    });
  }

  isOwner(): boolean {
    const currentUser = this.authService.currentUser();
    const post = this.post();
    if (!currentUser || !post) return false;
    return currentUser.id === post.userId || currentUser.id === post.user?.id;
  }

  loadPost(id: number): void {
    this.loading.set(true);
    this.postService.getPost(id).subscribe({
      next: (response) => {
        if (response.success) {
          this.post.set(response.data);
        }
        this.loading.set(false);
      },
      error: (err) => {
        if (err.status === 403) {
          this.isBlocked.set(true);
        }
        this.loading.set(false);
      },
    });
  }

  loadComments(postId: number): void {
    this.commentService.getCommentsByPost(postId).subscribe({
      next: (response) => {
        if (response.success) {
          this.comments.set(response.data);
        }
      },
    });
  }

  checkLikeStatus(postId: number): void {
    this.likeService.checkLiked(postId).subscribe({
      next: (response) => {
        this.isLiked.set(response.data?.isLiked || false);
      },
    });
  }

  checkFavoriteStatus(postId: number): void {
    this.favoriteService.checkFavorite(postId).subscribe({
      next: (response) => {
        this.isFavorite.set(response.data?.isFavorited || false);
      },
    });
  }

  toggleLike(): void {
    if (!this.authService.isLoggedIn()) {
      this.toastService.info('Vui lòng đăng nhập để thích bài viết');
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    if (!this.post()) return;

    const postId = this.post()!.id;

    if (this.isLiked()) {
      this.likeService.unlikePost(postId).subscribe({
        next: () => {
          this.isLiked.set(false);
          this.post.update((p) => (p ? { ...p, likeCount: p.likeCount - 1 } : p));
          this.toastService.success('Đã bỏ thích');
        },
        error: (err) => {
          console.error('Unlike error:', err);
          this.toastService.error('Không thể bỏ thích: ' + (err.error?.message || err.message));
        }
      });
    } else {
      this.likeService.likePost(postId).subscribe({
        next: () => {
          this.isLiked.set(true);
          this.post.update((p) => (p ? { ...p, likeCount: p.likeCount + 1 } : p));
          this.toastService.success('Đã thích bài viết');
        },
        error: (err) => {
          console.error('Like error:', err);
          this.toastService.error('Không thể thích: ' + (err.error?.message || err.message));
        }
      });
    }
  }

  toggleFavorite(): void {
    if (!this.authService.isLoggedIn()) {
      this.toastService.info('Vui lòng đăng nhập để lưu công thức');
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    if (!this.post()) return;

    const postId = this.post()!.id;

    if (this.isFavorite()) {
      this.favoriteService.removeFavorite(postId).subscribe({
        next: () => {
          this.isFavorite.set(false);
          this.toastService.success('Đã xóa khỏi danh sách yêu thích');
        },
        error: (err) => {
          console.error('Remove favorite error:', err);
          this.toastService.error('Không thể xóa: ' + (err.error?.message || err.message));
        }
      });
    } else {
      this.favoriteService.addFavorite(postId).subscribe({
        next: () => {
          this.isFavorite.set(true);
          this.toastService.success('Đã lưu vào danh sách yêu thích');
        },
        error: (err) => {
          console.error('Add favorite error:', err);
          this.toastService.error('Không thể lưu: ' + (err.error?.message || err.message));
        }
      });
    }
  }

  sharePost(): void {
    if (navigator.share && this.post()) {
      navigator.share({
        title: this.post()!.title,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      this.toastService.success('Đã sao chép link!');
    }
  }

  submitComment(): void {
    if (!this.newComment.trim() || !this.post()) return;

    this.submittingComment.set(true);

    this.commentService
      .createComment({ postId: this.post()!.id, content: this.newComment })
      .subscribe({
        next: () => {
          this.toastService.success('Đã gửi bình luận');
          this.newComment = '';
          this.loadComments(this.post()!.id);
          this.post.update((p) => (p ? { ...p, commentCount: p.commentCount + 1 } : p));
          this.submittingComment.set(false);
        },
        error: () => {
          this.toastService.error('Không thể gửi bình luận');
          this.submittingComment.set(false);
        },
      });
  }

  showReplyForm(commentId: number, mentionUsername?: string): void {
    this.replyingTo.set(commentId);
    this.replyContent = mentionUsername ? `@${mentionUsername} ` : '';
  }

  cancelReply(): void {
    this.replyingTo.set(null);
    this.replyContent = '';
  }

  submitReply(parentId: number): void {
    if (!this.replyContent.trim() || !this.post()) return;

    this.submittingReply.set(true);

    this.commentService
      .createComment({
        postId: this.post()!.id,
        content: this.replyContent,
        parentId: parentId,
      })
      .subscribe({
        next: () => {
          this.toastService.success('Đã gửi trả lời');
          this.replyContent = '';
          this.replyingTo.set(null);
          this.loadComments(this.post()!.id);
          this.post.update((p) => (p ? { ...p, commentCount: p.commentCount + 1 } : p));
          this.submittingReply.set(false);
        },
        error: () => {
          this.toastService.error('Không thể gửi trả lời');
          this.submittingReply.set(false);
        },
      });
  }

  getTotalCommentCount(): number {
    let count = 0;
    for (const comment of this.comments()) {
      count++;
      if (comment.replies) {
        count += comment.replies.length;
      }
    }
    return count;
  }

  getDifficultyLabel(difficulty: string): string {
    const labels: Record<string, string> = {
      easy: 'Dễ',
      medium: 'Trung bình',
      hard: 'Khó',
    };
    return labels[difficulty.toLowerCase()] || difficulty;
  }

  formatContent(content: string | undefined | null): string {
    if (!content) return '';
    return content
      .split('\n')
      .map(line => `<p>${line}</p>`)
      .join('');
  }

  formatIngredients(content: string | undefined | null): string {
    if (!content) return '';
    return content
      .split('\n')
      .filter(line => line.trim())
      .map(line => {
        const trimmed = line.trim();
        // Remove leading dash or bullet if present
        const cleaned = trimmed.replace(/^[-•]\s*/, '');
        return `<div class="ingredient-item"><span class="material-icons">check_circle</span><span>${cleaned}</span></div>`;
      })
      .join('');
  }

  // Get ingredients sections
  getIngredientsSections(): any[] {
    if (!this.post()?.sections) return [];
    return this.post()!.sections!.filter(s => s.type === 'ingredients');
  }

  // Get steps with their associated images
  getStepsWithImages(): { stepNumber: number; content: string; imageUrl?: string; imageCaption?: string; order: number }[] {
    if (!this.post()?.sections) return [];

    const sections = this.post()!.sections!;
    const result: { stepNumber: number; content: string; imageUrl?: string; imageCaption?: string; order: number }[] = [];
    let stepCounter = 1;

    for (let i = 0; i < sections.length; i++) {
      const section = sections[i];
      if (section.type === 'steps' || section.type === 'instructions') {
        // Extract step content
        let content = section.content || '';

        // Remove step number prefixes from content like "1. ...", "Bước 1: ...", "Bước 1. ..."
        const numMatch = content.match(/^\d+\.\s*(.+)/);
        const buocMatch = content.match(/^Bước\s*\d+\s*[:：.]\s*(.+)/i);

        if (buocMatch) {
          content = buocMatch[1];
        } else if (numMatch) {
          content = numMatch[1];
        }

        // Check if next section is an image (associate image with this step)
        let imageUrl: string | undefined;
        let imageCaption: string | undefined;
        if (i + 1 < sections.length && sections[i + 1].type === 'image') {
          imageUrl = sections[i + 1].imageUrl;
          imageCaption = sections[i + 1].imageCaption;
        }

        result.push({
          stepNumber: stepCounter++,
          content: content.trim(),
          imageUrl,
          imageCaption,
          order: section.order || i
        });
      }
    }

    return result;
  }

  // Get other sections (text, standalone images not associated with steps)
  getOtherSections(): any[] {
    if (!this.post()?.sections) return [];

    const sections = this.post()!.sections!;
    const usedImageIndices: number[] = [];

    // Find which images are used by steps
    for (let i = 0; i < sections.length; i++) {
      if ((sections[i].type === 'steps' || sections[i].type === 'instructions') &&
        i + 1 < sections.length && sections[i + 1].type === 'image') {
        usedImageIndices.push(i + 1);
      }
    }

    return sections.filter((s, index) => {
      // Exclude ingredients and steps
      if (s.type === 'ingredients' || s.type === 'steps' || s.type === 'instructions') {
        return false;
      }
      // Exclude images that are associated with steps
      if (s.type === 'image' && usedImageIndices.includes(index)) {
        return false;
      }
      return true;
    });
  }

  // Share methods
  toggleShareMenu(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.showShareMenu.update(v => !v);
  }

  shareToFacebook(): void {
    if (!this.post()) return;
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank', 'width=600,height=400');
    this.showShareMenu.set(false);
  }

  shareToTwitter(): void {
    if (!this.post()) return;
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`Xem công thức ${this.post()!.title} trên WebFood: `);
    window.open(`https://x.com/intent/tweet?url=${url}&text=${text}`, '_blank', 'width=600,height=400');
    this.showShareMenu.set(false);
  }

  copyLink(): void {
    navigator.clipboard.writeText(window.location.href);
    this.toastService.success('Đã sao chép link!');
    this.showShareMenu.set(false);
  }

  // Report methods
  openReportModal(): void {
    if (!this.authService.isLoggedIn()) {
      this.toastService.info('Vui lòng đăng nhập để báo cáo');
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    this.reportType.set('post');
    this.reportTargetId.set(this.post()!.id);
    this.showReportModal.set(true);
    this.selectedReportReason = '';
    this.reportDescription = '';
  }

  openCommentReportModal(commentId: number): void {
    if (!this.authService.isLoggedIn()) {
      this.toastService.info('Vui lòng đăng nhập để báo cáo');
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    this.reportType.set('comment');
    this.reportTargetId.set(commentId);
    this.showReportModal.set(true);
    this.selectedReportReason = '';
    this.reportDescription = '';
  }

  closeReportModal(): void {
    this.showReportModal.set(false);
    this.selectedReportReason = '';
    this.reportDescription = '';
  }

  submitReport(): void {
    if (!this.selectedReportReason || !this.reportTargetId()) return;

    this.submittingReport.set(true);

    this.reportService.createReport({
      type: this.reportType(),
      targetId: this.reportTargetId(),
      reason: this.selectedReportReason,
      description: this.reportDescription || undefined,
    }).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.success(response.message || 'Cảm ơn bạn đã báo cáo. Chúng tôi sẽ xem xét và xử lý.');
          this.closeReportModal();
        }
        this.submittingReport.set(false);
      },
      error: (error) => {
        this.toastService.error(error.error?.message || 'Không thể gửi báo cáo');
        this.submittingReport.set(false);
      },
    });
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.showShareMenu()) {
      this.showShareMenu.set(false);
    }
  }
}

