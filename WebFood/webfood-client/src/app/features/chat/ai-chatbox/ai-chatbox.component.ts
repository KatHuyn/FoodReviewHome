import { Component, inject, signal, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AIChatService, AIChatResponse } from '../../../core/services/ai-chat.service';
import { AIChatMessage } from '../../../core/models/message.model';

@Component({
    selector: 'app-ai-chatbox',
    standalone: true,
    imports: [FormsModule, RouterLink],
    template: `
    <!-- Floating Chat Button -->
    @if (!isOpen()) {
      <button class="chat-button" (click)="toggleChat()">
        <span class="material-icons">smart_toy</span>
      </button>
    }

    <!-- Chat Window -->
    @if (isOpen()) {
      <div class="chat-window">
        <div class="chat-header">
          <div class="header-info">
            <span class="material-icons">smart_toy</span>
            <span>Trợ lý Ẩm thực AI</span>
          </div>
          <button class="close-btn" (click)="toggleChat()">
            <span class="material-icons">close</span>
          </button>
        </div>

        <div class="chat-messages" #messagesContainer>
          @if (messages().length === 0) {
            <div class="welcome-message">
              <span class="material-icons">restaurant</span>
              <h3>Xin chào! 👋</h3>
              <p>Tôi là trợ lý ẩm thực AI. Hãy hỏi tôi về:</p>
              <ul>
                <li>Công thức nấu ăn</li>
                <li>Cách chế biến món ăn</li>
                <li>Mẹo nấu ăn</li>
              </ul>
              <div class="suggestions">
                <button (click)="sendSuggestion('Cách làm phở bò')">🍜 Cách làm phở bò</button>
                <button (click)="sendSuggestion('Món gì dễ làm cho người mới?')">🍳 Món dễ làm</button>
                <button (click)="sendSuggestion('Mẹo nấu cơm ngon')">🍚 Mẹo nấu cơm</button>
              </div>
            </div>
          }

          @for (msg of messages(); track msg.timestamp) {
            <div class="message" [class.user]="msg.role === 'user'" [class.assistant]="msg.role === 'assistant'">
              @if (msg.role === 'assistant') {
                <span class="material-icons avatar">smart_toy</span>
              }
              <div class="message-content">
                <p>{{ msg.content }}</p>
                @if (msg.relatedRecipes && msg.relatedRecipes.length > 0) {
                  <div class="related-recipes">
                    <h4>Công thức liên quan:</h4>
                    @for (recipe of msg.relatedRecipes; track recipe.id) {
                      <a [routerLink]="['/posts', recipe.id]" class="recipe-link" (click)="toggleChat()">
                        @if (recipe.coverImage) {
                          <img [src]="recipe.coverImage" [alt]="recipe.title" />
                        }
                        <span>{{ recipe.title }}</span>
                      </a>
                    }
                  </div>
                }
              </div>
            </div>
          }

          @if (loading()) {
            <div class="message assistant">
              <span class="material-icons avatar">smart_toy</span>
              <div class="message-content typing">
                <span></span><span></span><span></span>
              </div>
            </div>
          }
        </div>

        <form class="chat-input" (ngSubmit)="sendMessage()">
          <input
            type="text"
            [(ngModel)]="inputMessage"
            name="message"
            placeholder="Hỏi về công thức nấu ăn..."
            [disabled]="loading()"
          />
          <button type="submit" [disabled]="!inputMessage.trim() || loading()">
            <span class="material-icons">send</span>
          </button>
        </form>
      </div>
    }
  `,
    styles: [`
    .chat-button {
      position: fixed;
      bottom: 24px;
      right: 24px;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary-color) 0%, #ff8c5a 100%);
      border: none;
      color: white;
      cursor: pointer;
      box-shadow: 0 4px 20px rgba(255, 107, 53, 0.4);
      z-index: 1000;
      transition: transform 0.3s, box-shadow 0.3s;

      &:hover {
        transform: scale(1.1);
        box-shadow: 0 6px 30px rgba(255, 107, 53, 0.5);
      }

      .material-icons {
        font-size: 28px;
      }
    }

    .chat-window {
      position: fixed;
      bottom: 24px;
      right: 24px;
      width: 380px;
      height: 550px;
      background: white;
      border-radius: 16px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
      display: flex;
      flex-direction: column;
      z-index: 1000;
      overflow: hidden;
    }

    .chat-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px;
      background: linear-gradient(135deg, var(--primary-color) 0%, #ff8c5a 100%);
      color: white;

      .header-info {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 600;
      }

      .close-btn {
        background: rgba(255, 255, 255, 0.2);
        border: none;
        color: white;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;

        &:hover {
          background: rgba(255, 255, 255, 0.3);
        }
      }
    }

    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .welcome-message {
      text-align: center;
      padding: 20px;

      .material-icons {
        font-size: 48px;
        color: var(--primary-color);
      }

      h3 {
        margin: 12px 0 8px;
      }

      p {
        color: var(--text-light);
        margin-bottom: 8px;
      }

      ul {
        text-align: left;
        padding-left: 24px;
        margin-bottom: 16px;
        color: var(--text-light);
      }

      .suggestions {
        display: flex;
        flex-direction: column;
        gap: 8px;

        button {
          padding: 10px 16px;
          border: 1px solid var(--border-color);
          border-radius: 20px;
          background: white;
          cursor: pointer;
          transition: all 0.2s;

          &:hover {
            border-color: var(--primary-color);
            background: rgba(255, 107, 53, 0.05);
          }
        }
      }
    }

    .message {
      display: flex;
      gap: 8px;
      max-width: 90%;

      &.user {
        align-self: flex-end;
        flex-direction: row-reverse;

        .message-content {
          background: var(--primary-color);
          color: white;
          border-radius: 16px 16px 4px 16px;
        }
      }

      &.assistant {
        align-self: flex-start;

        .message-content {
          background: var(--bg-color);
          border-radius: 16px 16px 16px 4px;
        }
      }

      .avatar {
        width: 32px;
        height: 32px;
        background: var(--primary-color);
        color: white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        flex-shrink: 0;
      }

      .message-content {
        padding: 12px 16px;

        p {
          margin: 0;
          line-height: 1.5;
          white-space: pre-wrap;
        }

        &.typing {
          display: flex;
          gap: 4px;
          padding: 16px;

          span {
            width: 8px;
            height: 8px;
            background: var(--text-light);
            border-radius: 50%;
            animation: typing 1.4s infinite both;

            &:nth-child(2) { animation-delay: 0.2s; }
            &:nth-child(3) { animation-delay: 0.4s; }
          }
        }
      }
    }

    .related-recipes {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid var(--border-color);

      h4 {
        font-size: 13px;
        margin-bottom: 8px;
        color: var(--text-light);
      }

      .recipe-link {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px;
        background: white;
        border-radius: 8px;
        margin-bottom: 6px;
        text-decoration: none;
        color: var(--text-color);
        transition: all 0.2s;

        &:hover {
          background: var(--bg-color);
        }

        img {
          width: 40px;
          height: 40px;
          border-radius: 6px;
          object-fit: cover;
        }

        span {
          font-size: 14px;
          font-weight: 500;
        }
      }
    }

    .chat-input {
      display: flex;
      gap: 8px;
      padding: 12px 16px;
      border-top: 1px solid var(--border-color);

      input {
        flex: 1;
        padding: 12px 16px;
        border: 1px solid var(--border-color);
        border-radius: 24px;
        outline: none;

        &:focus {
          border-color: var(--primary-color);
        }
      }

      button {
        width: 44px;
        height: 44px;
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

    @keyframes typing {
      0%, 60%, 100% {
        transform: translateY(0);
      }
      30% {
        transform: translateY(-4px);
      }
    }

    @media (max-width: 480px) {
      .chat-window {
        width: calc(100% - 32px);
        height: calc(100% - 100px);
        bottom: 16px;
        right: 16px;
      }
    }
  `]
})
export class AIChatboxComponent implements AfterViewChecked {
    @ViewChild('messagesContainer') private messagesContainer!: ElementRef;

    private aiChatService = inject(AIChatService);

    isOpen = signal(false);
    loading = signal(false);
    messages = signal<AIChatMessage[]>([]);
    inputMessage = '';

    private shouldScroll = false;

    ngAfterViewChecked(): void {
        if (this.shouldScroll) {
            this.scrollToBottom();
            this.shouldScroll = false;
        }
    }

    toggleChat(): void {
        this.isOpen.update(v => !v);
    }

    sendSuggestion(text: string): void {
        this.inputMessage = text;
        this.sendMessage();
    }

    sendMessage(): void {
        if (!this.inputMessage.trim() || this.loading()) return;

        const userMessage: AIChatMessage = {
            role: 'user',
            content: this.inputMessage.trim(),
            timestamp: new Date()
        };

        this.messages.update(msgs => [...msgs, userMessage]);
        this.loading.set(true);
        this.shouldScroll = true;

        const messageText = this.inputMessage;
        this.inputMessage = '';

        this.aiChatService.sendMessage(messageText).subscribe({
            next: (response) => {
                const assistantMessage: AIChatMessage = {
                    role: 'assistant',
                    content: response.response,
                    relatedRecipes: response.relatedRecipes,
                    timestamp: new Date()
                };
                this.messages.update(msgs => [...msgs, assistantMessage]);
                this.loading.set(false);
                this.shouldScroll = true;
            },
            error: () => {
                const errorMessage: AIChatMessage = {
                    role: 'assistant',
                    content: 'Xin lỗi, tôi gặp lỗi khi xử lý yêu cầu. Vui lòng thử lại sau.',
                    timestamp: new Date()
                };
                this.messages.update(msgs => [...msgs, errorMessage]);
                this.loading.set(false);
                this.shouldScroll = true;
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
