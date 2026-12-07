import {
  Component,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import { ChatMessage, ChatUser } from '../../model/interfaces';
import { ChatSocketService } from '../../services/chat.socket.service';
import DateTimeHelper from 'src/app/suite/features/shared/helpers/date-time.helper';
import {
  selectAllPinnedMessagesGroupedByDate,
  selectUserUnReadPinnedMessageCount,
  selectUserUnReadPinnedMessagesGroupByDate,
} from '@store/chat-message/chat-message.selector';

@Component({
  selector: 'app-pinned-chat-messages',
  templateUrl: './pinned-chat-messages.component.html',
  styleUrls: ['./pinned-chat-messages.component.scss'],
})
export class PinnedChatMessagesComponent implements OnInit, OnDestroy {
  @Output() goBack = new EventEmitter<void>();

  groupedMessages: { [x: string]: ChatMessage[] } = {};
  dateGroups: string[] = [];
  pinCount = 0;
  unReadOnly = false;
  user: ChatUser | null = null;
  unsubscriber = new Subject<void>();
  messageUnsubscriber = new Subject<void>();

  constructor(
    private store: Store,
    private chatSocketService: ChatSocketService
  ) {}

  ngOnInit(): void {
    this.chatSocketService.userSubject$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        this.user = user;
      });

    this.store
      .select(selectUserUnReadPinnedMessageCount(this.user?.id || ''))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((count) => {
        this.pinCount = count;
      });

    this.selectMessages();
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
    this.messageUnsubscriber.next();
    this.messageUnsubscriber.complete();
  }

  selectMessages() {
    this.store
      .select(selectAllPinnedMessagesGroupedByDate)
      .pipe(takeUntil(this.messageUnsubscriber))
      .subscribe((groupedMessages) => {
        if (!this.unReadOnly) {
          this.groupedMessages = groupedMessages;
          this.dateGroups = Object.keys(groupedMessages);
        }
      });

    this.store
      .select(selectUserUnReadPinnedMessagesGroupByDate(this.user?.id || ''))
      .pipe(takeUntil(this.messageUnsubscriber))
      .subscribe((groupedMessages) => {
        if (this.unReadOnly) {
          this.groupedMessages = groupedMessages;
          this.dateGroups = Object.keys(groupedMessages);
        }
      });
  }

  trackById(index: any, item: any) {
    return index;
  }

  timeFromNow(date: string) {
    return DateTimeHelper.timeFromNow(date);
  }

  toggleUnRead() {
    this.unReadOnly = !this.unReadOnly;
    this.messageUnsubscriber.next();
    this.selectMessages();
  }

  onGoBack() {
    this.goBack.emit();
  }
}
