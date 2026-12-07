import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { AiService } from '../../../../services/ai.service';
import {
  ChatMessage,
  ChatUser,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { MessageSuggestionRequest } from '../../../../models/ai-models';
import { ChatFormatService } from '../../../../services/chat-format.service';

@Component({
  selector: 'app-message-suggestion',
  templateUrl: './message-suggestion.component.html',
  styleUrls: ['./message-suggestion.component.scss'],
})
export class MessageSuggestionComponent implements OnInit, OnDestroy {
  @Input() conversations!: ChatMessage[];
  @Input() user!: ChatUser;
  @Input() setExpanded$ = new Subject<boolean>();
  @Output() suggestion = new EventEmitter<string>();
  isLoading = false;
  expanded = false;
  isRightSidebarOpen = false;
  unsubscriber = new Subject<void>();
  hasError = false;
  message = '';
  isDragging = false;

  constructor(
    private aiService: AiService,
    private chatFormatService: ChatFormatService
  ) {}

  ngOnInit(): void {
    this.setExpanded$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((expanded) => {
        this.expanded = expanded;
        if (this.expanded) this.getMessageSuggestions();
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  toggle() {
    if (this.isDragging) return;
    this.expanded = !this.expanded;
    if (this.expanded) this.getMessageSuggestions();
  }

  toggleDrag(isDrag = false) {
    setTimeout(() => {
      this.isDragging = isDrag;
    }, 0);
  }

  selectMessage() {
    this.expanded = false;
    this.suggestion.emit(this.message);
  }

  getMessageSuggestions() {
    if (this.isLoading) return;
    const conversation: MessageSuggestionRequest[] = this.conversations
      .slice(0, 10)
      .map((d) => {
        const message = this.chatFormatService.getMessagePlainText(
          d ?? { text: '' }
        );
        let source: 'receiver' | 'sender' = 'receiver';
        if (d.senderJobProUserId === this.user.jobProUserId) {
          source = 'sender';
        }
        return { source, message };
      })
      .reverse();

    this.isLoading = true;
    this.hasError = false;
    this.message = '';
    this.aiService.getMessageSuggestion(conversation).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.hasError = !response.success;
        if (response.success) {
          this.message = response.data.suggested_message;
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.hasError = true;
      },
    });
  }
}
