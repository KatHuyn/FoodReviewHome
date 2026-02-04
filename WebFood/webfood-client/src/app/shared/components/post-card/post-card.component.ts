import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Post } from '../../../core/models/post.model';

@Component({
  selector: 'app-post-card',
  standalone: true,
  imports: [RouterLink],
  template: `
    <article class="post-card card" [routerLink]="['/posts', post.id]">
      <div class="post-image">
        @if (post.coverImage && !imageError) {
          <img [src]="post.coverImage" [alt]="post.title" (error)="onImageError()" />
        } @else {
          <div class="placeholder-image">
            <span class="material-icons">restaurant</span>
          </div>
        }
        @if (post.difficulty) {
          <span class="difficulty-badge" [class]="post.difficulty.toLowerCase()">
            {{ getDifficultyLabel(post.difficulty) }}
          </span>
        }
      </div>

      <div class="post-content">
        <h3 class="post-title">{{ post.title }}</h3>

        @if (post.description) {
          <p class="post-description">{{ post.description }}</p>
        }

        <div class="post-meta">
          @if (post.cookingTime) {
            <span class="meta-item">
              <span class="material-icons">schedule</span>
              {{ post.cookingTime }} phút
            </span>
          }
          @if (post.servings) {
            <span class="meta-item">
              <span class="material-icons">people</span>
              {{ post.servings }} người
            </span>
          }
        </div>

        <div class="post-footer">
          <div class="author">
            @if (post.user?.avatar) {
              <img [src]="post.user!.avatar" [alt]="post.user!.username" class="author-avatar" />
            } @else {
              <span class="material-icons author-avatar-placeholder">account_circle</span>
            }
            <span class="author-name">{{ post.user?.username }}</span>
          </div>

          <div class="post-stats">
            <span class="stat">
              <span class="material-icons">favorite</span>
              {{ post.likeCount }}
            </span>
            <span class="stat">
              <span class="material-icons">chat_bubble</span>
              {{ post.commentCount }}
            </span>
          </div>
        </div>
      </div>
    </article>
  `,
  styles: [
    `
      .post-card {
        cursor: pointer;
        transition: transform 0.2s, box-shadow 0.2s;

        &:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
        }
      }

      .post-image {
        position: relative;
        aspect-ratio: 16/10;
        overflow: hidden;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .placeholder-image {
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #f5f5f5 0%, #e0e0e0 100%);
          display: flex;
          align-items: center;
          justify-content: center;

          .material-icons {
            font-size: 48px;
            color: #bdbdbd;
          }
        }
      }

      .difficulty-badge {
        position: absolute;
        top: 12px;
        right: 12px;
        padding: 4px 12px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: 600;
        text-transform: uppercase;

        &.easy,
        &.dễ {
          background: var(--success-color);
          color: white;
        }

        &.medium,
        &.trung\ bình {
          background: var(--warning-color);
          color: var(--text-color);
        }

        &.hard,
        &.khó {
          background: var(--error-color);
          color: white;
        }
      }

      .post-content {
        padding: 16px;
      }

      .post-title {
        font-size: 18px;
        font-weight: 600;
        margin-bottom: 8px;
        line-height: 1.4;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .post-description {
        font-size: 14px;
        color: var(--text-light);
        margin-bottom: 12px;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .post-meta {
        display: flex;
        gap: 16px;
        margin-bottom: 12px;

        .meta-item {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 13px;
          color: var(--text-light);

          .material-icons {
            font-size: 16px;
          }
        }
      }

      .post-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-top: 12px;
        border-top: 1px solid var(--border-color);
      }

      .author {
        display: flex;
        align-items: center;
        gap: 8px;

        .author-avatar {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          object-fit: cover;
        }

        .author-avatar-placeholder {
          font-size: 28px;
          color: var(--text-light);
        }

        .author-name {
          font-size: 13px;
          font-weight: 500;
          color: var(--text-color);
        }
      }

      .post-stats {
        display: flex;
        gap: 12px;

        .stat {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 13px;
          color: var(--text-light);

          .material-icons {
            font-size: 16px;
          }
        }
      }
    `,
  ],
})
export class PostCardComponent {
  @Input({ required: true }) post!: Post;
  imageError = false;

  getDifficultyLabel(difficulty: string): string {
    const labels: Record<string, string> = {
      easy: 'Dễ',
      medium: 'Trung bình',
      hard: 'Khó',
    };
    return labels[difficulty.toLowerCase()] || difficulty;
  }

  onImageError(): void {
    this.imageError = true;
  }
}
