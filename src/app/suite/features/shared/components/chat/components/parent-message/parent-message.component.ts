import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import {
  ChatMessage,
  ChatUser,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import { ChatFormatService } from '../../../../services/chat-format.service';
import { Store } from '@ngrx/store';
import { selectMessageById } from '@store/chat-message/chat-message.selector';
import { ChatService } from '../../../../services/chat.service';
import { addMessage } from '@store/chat-message/chat-message.actions';
import { DatePipe, NgIf } from '@angular/common';
import { SafePipe } from '../../../../pipes/safe.pipe';

@Component({
  selector: 'app-parent-message',
  templateUrl: './parent-message.component.html',
  styleUrls: ['./parent-message.component.scss'],
  standalone: true,
  imports: [NgIf, DatePipe, SafePipe],
})
export class ParentMessageComponent implements OnInit, OnDestroy {
  @Input() messageId!: string;
  @Output() scrollTo = new EventEmitter<string>();

  isLoading = false;
  message?: ChatMessage;
  teamMembers = new Map<string, TeamMemberProfile>();
  user: ChatUser | null = null;
  unsubscriber = new Subject<void>();

  constructor(
    private chatSocketService: ChatSocketService,
    private chatFormatService: ChatFormatService,
    private chatService: ChatService,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.chatSocketService.userSubject$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        this.user = user;
      });

    this.chatSocketService.teamMembers$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members) => {
        if (members) this.teamMembers = members;
      });

    this.store
      .select(selectMessageById(this.messageId!))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((message) => {
        this.message = message;
        if (!message) {
          this.getMessage();
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get senderJobProUserId() {
    return this.message?.senderJobProUserId;
  }

  get senderProfile() {
    return this.teamMembers.get(this.senderJobProUserId!);
  }

  get isCurrentUser() {
    return this.message?.senderJobProUserId === this.user?.jobProUserId;
  }

  get senderName() {
    return this.isCurrentUser ? 'You' : this.senderProfile?.username ?? '';
  }

  get text() {
    return `${this.chatFormatService.getMessageText(
      this.message ?? { text: '' }
    )}`;
  }

  get files() {
    return this.message?.files ?? [];
  }

  get fgColor() {
    return '#ffffff';
  }
  onScrollTo() {
    const messageToScrollTo = document.querySelector(
      `[data-message-id="${this.messageId}"]`
    );
    if (messageToScrollTo) {
      messageToScrollTo.scrollIntoView({ behavior: 'smooth' });
    }
  }

  getMessage() {
    if (this.isLoading) return;

    this.isLoading = true;
    this.chatService.getMessage(this.messageId).subscribe({
      next: (message) => {
        this.message = message;
        this.isLoading = false;
        this.store.dispatch(addMessage({ message }));
      },
      error: () => (this.isLoading = false),
    });
  }
}
