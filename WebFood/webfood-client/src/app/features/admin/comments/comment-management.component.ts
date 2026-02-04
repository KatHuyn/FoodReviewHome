import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService, AdminComment } from '../../../core/services/admin.service';

@Component({
  selector: 'app-comment-management',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './comment-management.component.html',
  styleUrl: './comment-management.component.scss'
})
export class CommentManagementComponent implements OnInit {
  private adminService = inject(AdminService);

  comments = signal<AdminComment[]>([]);
  filteredComments = signal<AdminComment[]>([]);
  loading = signal(true);
  currentPage = signal(1);
  totalPages = signal(1);
  pageSize = 20;

  searchTerm = '';

  showDeleteModal = signal(false);
  selectedComment = signal<AdminComment | null>(null);

  ngOnInit(): void {
    this.loadComments();
  }

  loadComments(): void {
    this.loading.set(true);
    this.adminService.getAllComments(this.currentPage(), this.pageSize).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.comments.set(res.data.items || []);
          this.totalPages.set(Math.ceil((res.data.totalCount || 0) / this.pageSize) || 1);
          this.filterComments();
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  filterComments(): void {
    let filtered = this.comments();

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(c => 
        c.content.toLowerCase().includes(term) ||
        c.user.username.toLowerCase().includes(term) ||
        c.post.title.toLowerCase().includes(term)
      );
    }

    this.filteredComments.set(filtered);
  }

  changePage(page: number): void {
    this.currentPage.set(page);
    this.loadComments();
  }

  confirmDelete(comment: AdminComment): void {
    this.selectedComment.set(comment);
    this.showDeleteModal.set(true);
  }

  closeDeleteModal(): void {
    this.showDeleteModal.set(false);
    this.selectedComment.set(null);
  }

  deleteComment(): void {
    const comment = this.selectedComment();
    if (!comment) return;

    this.adminService.deleteComment(comment.id).subscribe({
      next: (res) => {
        if (res.success) {
          this.loadComments();
          this.closeDeleteModal();
        } else {
          alert('Không thể xóa comment: ' + (res.message || 'Lỗi không xác định'));
        }
      },
      error: (err) => {
        alert('Không thể xóa comment');
      }
    });
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
