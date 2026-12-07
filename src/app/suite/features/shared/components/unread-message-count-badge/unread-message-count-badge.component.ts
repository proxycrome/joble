import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import * as ChatStore from '../../../../../store-core/store/chat/chat.selector';
import { combineLatest, Subject, takeUntil } from 'rxjs';
import * as ChatActivityActions from '@store/chat-activity.store';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';

@Component({
  selector: 'app-unread-message-count-badge',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './unread-message-count-badge.component.html',
  styleUrls: ['./unread-message-count-badge.component.scss'],
})
export class UnreadMessageCountBadgeComponent implements OnInit, OnDestroy {
  totalUnread = 0;
  unsubscriber = new Subject<void>();
  unsubscriberUser = new Subject<void>();

  constructor(private store: Store) {}

  ngOnInit(): void {
    this.store
      .select(selectChatUser)
      .pipe(takeUntil(this.unsubscriberUser))
      .subscribe((user) => {
        if (user) {
          this.unsubscriberUser.next();
          this.unsubscriberUser.complete();
          combineLatest([
            this.store.select(ChatActivityActions.selectUnReadCount),
            this.store.select(
              ChatStore.selectTotalUnReadMessageCount(user?.jobProUserId)
            ),
          ])
            .pipe(takeUntil(this.unsubscriber))
            .subscribe(([unreadActivity, totalUnread]) => {
              this.totalUnread = totalUnread + unreadActivity;
            });
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
    this.unsubscriberUser.next();
    this.unsubscriberUser.complete();
  }

  get count() {
    return this.totalUnread < 10 ? `${this.totalUnread}` : `+9`;
  }
}
