import { Component, inject, signal, OnInit, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { DatePipe } from '@angular/common';
import { MessageService } from '../../../core/services/message.service';
import { Conversation, ConversationDetail, Message } from '../../../core/models/message.model';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-messenger',
    standalone: true,
    imports: [FormsModule, RouterLink, DatePipe],
    template: `
    <div class="messenger-page">
      <div class="messenger-container">
        <!-- Conversations List -->
        <div class="conversations-panel" [class.hidden-mobile]="selectedConversation()">
          <div class="panel-header">
            <h2>Tin nhắn</h2>
          </div>

          <div class="conversations-list">
            @if (loading()) {
              <div class="loading">
                <div class="spinner"></div>
              </div>
            } @else if (conversations().length === 0) {
              <div class="empty-state">
                <span class="material-icons">chat_bubble_outline</span>
                <p>Chưa có cuộc trò chuyện nào</p>
              </div>
            } @else {
              @for (conv of conversations(); track conv.id) {
                <div 
                  class="conversation-item" 
                  [class.active]="selectedConversation()?.otherUserId === conv.otherUserId"
                  (click)="selectConversation(conv.otherUserId)"
                >
                  <img 
                    [src]="conv.otherUserAvatar || 'assets/default-avatar.png'" 
                    [alt]="conv.otherUserUsername"
                    class="avatar"
                  />
                  <div class="conv-info">
                    <div class="conv-header">
                      <span class="username">{{ conv.otherUserUsername }}</span>
                      <span class="time">{{ conv.lastMessageAt | date:'HH:mm' }}</span>
                    </div>
                    <p class="last-message" [class.unread]="conv.unreadCount > 0">
                      {{ conv.lastMessage || 'Bắt đầu trò chuyện' }}
                    </p>
                  </div>
                  @if (conv.unreadCount > 0) {
                    <span class="unread-badge">{{ conv.unreadCount }}</span>
                  }
                </div>
              }
            }
          </div>
        </div>

        <!-- Chat Area -->
        <div class="chat-panel" [class.hidden-mobile]="!selectedConversation()">
          @if (selectedConversation()) {
            <div class="chat-header">
              <button class="back-btn mobile-only" (click)="closeConversation()">
                <span class="material-icons">arrow_back</span>
              </button>
              <img 
                [src]="selectedConversation()!.otherUserAvatar || 'assets/default-avatar.png'" 
                [alt]="selectedConversation()!.otherUserUsername"
                class="avatar"
              />
              <div class="user-info">
                <span class="username">{{ selectedConversation()!.otherUserUsername }}</span>
                <span class="status">Hoạt động</span>
              </div>
            </div>

            <div class="chat-messages" #messagesContainer>
              @for (msg of selectedConversation()!.messages; track msg.id) {
                <div 
                  class="message" 
                  [class.sent]="msg.senderId === currentUserId()"
                  [class.received]="msg.senderId !== currentUserId()"
                >
                  <div class="message-bubble">
                    <p>{{ msg.content }}</p>
                  </div>
                  <span class="message-time">{{ msg.createdAt | date:'HH:mm' }}</span>
                </div>
              }
            </div>

            <form class="message-input" (ngSubmit)="sendMessage()">
              <input
                type="text"
                [(ngModel)]="messageText"
                name="message"
                placeholder="Nhập tin nhắn..."
                autocomplete="off"
              />
              <button type="submit" [disabled]="!messageText.trim()">
                <span class="material-icons">send</span>
              </button>
            </form>
          } @else {
            <div class="no-conversation">
              <span class="material-icons">forum</span>
              <h3>Chọn một cuộc trò chuyện</h3>
              <p>Chọn một người dùng từ danh sách bên trái để bắt đầu trò chuyện</p>
            </div>
          }
        </div>
      </div>
    </div>
  `,
    styles: [`
    .messenger-page {
      min-height: calc(100vh - 70px);
      background: var(--bg-color);
      padding: 24px;
    }

    .messenger-container {
      max-width: 1200px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: 350px 1fr;
      height: calc(100vh - 118px);
      background: white;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 24px rgba(0, 0, 0, 0.1);
    }

    .conversations-panel {
      border-right: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
    }

    .panel-header {
      padding: 20px 24px;
      border-bottom: 1px solid var(--border-color);

      h2 {
        margin: 0;
        font-size: 24px;
      }
    }

    .conversations-list {
      flex: 1;
      overflow-y: auto;
    }

    .conversation-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 24px;
      cursor: pointer;
      transition: background 0.2s;
      position: relative;

      &:hover {
        background: var(--bg-color);
      }

      &.active {
        background: rgba(255, 107, 53, 0.1);
      }

      .avatar {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        object-fit: cover;
      }

      .conv-info {
        flex: 1;
        min-width: 0;

        .conv-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 4px;

          .username {
            font-weight: 600;
          }

          .time {
            font-size: 12px;
            color: var(--text-light);
          }
        }

        .last-message {
          margin: 0;
          font-size: 14px;
          color: var(--text-light);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;

          &.unread {
            color: var(--text-color);
            font-weight: 600;
          }
        }
      }

      .unread-badge {
        position: absolute;
        right: 24px;
        top: 50%;
        transform: translateY(-50%);
        background: var(--primary-color);
        color: white;
        font-size: 12px;
        font-weight: 600;
        padding: 2px 8px;
        border-radius: 10px;
        min-width: 20px;
        text-align: center;
      }
    }

    .chat-panel {
      display: flex;
      flex-direction: column;
    }

    .chat-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 24px;
      border-bottom: 1px solid var(--border-color);

      .avatar {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        object-fit: cover;
      }

      .user-info {
        display: flex;
        flex-direction: column;

        .username {
          font-weight: 600;
          font-size: 16px;
        }

        .status {
          font-size: 12px;
          color: #4caf50;
        }
      }

      .back-btn {
        display: none;
      }
    }

    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .message {
      display: flex;
      flex-direction: column;
      max-width: 70%;

      &.sent {
        align-self: flex-end;
        align-items: flex-end;

        .message-bubble {
          background: var(--primary-color);
          color: white;
          border-radius: 18px 18px 4px 18px;
        }
      }

      &.received {
        align-self: flex-start;
        align-items: flex-start;

        .message-bubble {
          background: var(--bg-color);
          border-radius: 18px 18px 18px 4px;
        }
      }

      .message-bubble {
        padding: 12px 16px;

        p {
          margin: 0;
          line-height: 1.5;
        }
      }

      .message-time {
        font-size: 11px;
        color: var(--text-light);
        margin-top: 4px;
      }
    }

    .message-input {
      display: flex;
      gap: 12px;
      padding: 16px 24px;
      border-top: 1px solid var(--border-color);

      input {
        flex: 1;
        padding: 14px 20px;
        border: 1px solid var(--border-color);
        border-radius: 24px;
        outline: none;
        font-size: 15px;

        &:focus {
          border-color: var(--primary-color);
        }
      }

      button {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background: var(--primary-color);
        border: none;
        color: white;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;

        &:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        &:not(:disabled):hover {
          background: #e55a20;
        }
      }
    }

    .no-conversation {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: var(--text-light);

      .material-icons {
        font-size: 64px;
        margin-bottom: 16px;
        opacity: 0.5;
      }

      h3 {
        margin: 0 0 8px;
        color: var(--text-color);
      }
    }

    .loading, .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 48px;
      color: var(--text-light);

      .material-icons {
        font-size: 48px;
        margin-bottom: 12px;
        opacity: 0.5;
      }
    }

    .spinner {
      width: 32px;
      height: 32px;
      border: 3px solid var(--border-color);
      border-top-color: var(--primary-color);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .mobile-only {
      display: none;
    }

    @media (max-width: 768px) {
      .messenger-page {
        padding: 0;
      }

      .messenger-container {
        grid-template-columns: 1fr;
        height: calc(100vh - 70px);
        border-radius: 0;
      }

      .hidden-mobile {
        display: none !important;
      }

      .mobile-only {
        display: flex;
      }

      .chat-header .back-btn {
        display: flex;
        background: none;
        border: none;
        color: var(--text-color);
        cursor: pointer;
        padding: 8px;
        margin-left: -8px;
      }
    }
  `]
})
export class MessengerComponent implements OnInit, AfterViewChecked {
    @ViewChild('messagesContainer') private messagesContainer!: ElementRef;

    private messageService = inject(MessageService);
    private authService = inject(AuthService);
    private route = inject(ActivatedRoute);

    conversations = signal<Conversation[]>([]);
    selectedConversation = signal<ConversationDetail | null>(null);
    loading = signal(false);
    currentUserId = signal(0);
    messageText = '';

    private shouldScroll = false;

    ngOnInit(): void {
        const userId = this.authService.getCurrentUserId();
        if (userId) {
            this.currentUserId.set(userId);
        }

        this.loadConversations();

        // Check if there's a userId in route params to start a conversation
        this.route.queryParams.subscribe((params: any) => {
            if (params['userId']) {
                this.selectConversation(+params['userId']);
            }
        });
    }

    ngAfterViewChecked(): void {
        if (this.shouldScroll) {
            this.scrollToBottom();
            this.shouldScroll = false;
        }
    }

    loadConversations(): void {
        this.loading.set(true);
        this.messageService.getConversations().subscribe({
            next: (response) => {
                if (response.success) {
                    this.conversations.set(response.data);
                }
                this.loading.set(false);
            },
            error: () => {
                this.loading.set(false);
            }
        });
    }

    selectConversation(otherUserId: number): void {
        this.messageService.getConversation(otherUserId).subscribe({
            next: (response) => {
                if (response.success) {
                    this.selectedConversation.set(response.data);
                    this.shouldScroll = true;

                    // Mark as read
                    if (response.data.conversationId > 0) {
                        this.messageService.markAsRead(response.data.conversationId).subscribe();

                        // Update unread count in list
                        this.conversations.update(convs =>
                            convs.map(c => c.otherUserId === otherUserId ? { ...c, unreadCount: 0 } : c)
                        );
                    }
                }
            }
        });
    }

    closeConversation(): void {
        this.selectedConversation.set(null);
    }

    sendMessage(): void {
        if (!this.messageText.trim() || !this.selectedConversation()) return;

        const content = this.messageText.trim();
        const receiverId = this.selectedConversation()!.otherUserId;
        this.messageText = '';

        this.messageService.sendMessage({ receiverId, content }).subscribe({
            next: (response) => {
                if (response.success) {
                    // Add message to current conversation
                    this.selectedConversation.update(conv => {
                        if (!conv) return conv;
                        return {
                            ...conv,
                            conversationId: conv.conversationId || response.data.id,
                            messages: [...conv.messages, response.data]
                        };
                    });
                    this.shouldScroll = true;

                    // Update last message in conversations list
                    this.conversations.update(convs => {
                        const exists = convs.some(c => c.otherUserId === receiverId);
                        if (exists) {
                            return convs.map(c =>
                                c.otherUserId === receiverId
                                    ? { ...c, lastMessage: content, lastMessageAt: new Date() }
                                    : c
                            );
                        } else {
                            // Add new conversation to list
                            return [{
                                id: response.data.id,
                                otherUserId: receiverId,
                                otherUserUsername: this.selectedConversation()?.otherUserUsername,
                                otherUserAvatar: this.selectedConversation()?.otherUserAvatar,
                                lastMessage: content,
                                lastMessageAt: new Date(),
                                unreadCount: 0
                            }, ...convs];
                        }
                    });
                }
            }
        });
    }

    private scrollToBottom(): void {
        if (this.messagesContainer) {
            const element = this.messagesContainer.nativeElement;
            element.scrollTop = element.scrollHeight;
        }
    }
}
