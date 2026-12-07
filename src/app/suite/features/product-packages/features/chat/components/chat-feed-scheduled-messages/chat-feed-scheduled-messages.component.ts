import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { ChatMenuHeaderComponent } from '../chat-menu-header/chat-menu-header.component';
import { ConnectionRequestComponent } from '../connection-request/connection-request.component';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { DialogService } from '../../services/dialog.service';
import { ChatFeedEmptyComponent } from '../chat-feed-empty/chat-feed-empty.component';
import { ChatItemBotComponent } from '../chat-item-bot/chat-item-bot.component';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import { Store } from '@ngrx/store';
import { ChatListComponent } from '../chat-list/chat-list.component';
import {
  fetchScheduledMessagesFailure,
  fetchScheduledMessagesSuccess,
  selectAllScheduledMesages,
} from '@store/schedule-message.store';
import { ScheduledMessageModel } from 'src/app/suite/features/shared/models/chat/message-schedule';
import { ScheduleMessageService } from 'src/app/suite/features/shared/services/schedule-message.service';
import { ScheduledMessageComponent } from '../scheduled-message/scheduled-message.component';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    ChatFeedEmptyComponent,
    ScheduledMessageComponent,
  ],
  selector: 'app-chat-feed-scheduled-messages',
  templateUrl: './chat-feed-scheduled-messages.component.html',
  styleUrls: ['./chat-feed-scheduled-messages.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class ChatFeedScheduledMessagesComponent implements OnInit, OnDestroy {
  icon = 'assets/icons/message-time.svg';
  messages: ScheduledMessageModel[] = [];
  search$ = new BehaviorSubject<string>('');
  unsubscriber = new Subject<void>();

  constructor(
    private scheduleMessageService: ScheduleMessageService,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.search$.pipe(takeUntil(this.unsubscriber)).subscribe((term) => {
      this.store
        .select(selectAllScheduledMesages)
        .pipe(takeUntil(this.unsubscriber))
        .subscribe((messages) => {
          if (term) {
            term = term.toLowerCase();
            this.messages = messages.filter((d) => {
              const name = d.chat?.name?.toLowerCase();
              return name?.includes(term);
            });
          } else {
            this.messages = messages;
          }
        });
    });

    if (this.messages.length === 0) {
      this.loadScheduledMessages();
    }
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get hasMessages() {
    return this.messages.length > 0;
  }

  addScheduledMessage() {
    this.scheduleMessageService.openSchedule({});
  }

  loadScheduledMessages() {
    this.scheduleMessageService.getSchedules().subscribe({
      next: (schedules) => {
        this.store.dispatch(fetchScheduledMessagesSuccess({ schedules }));
      },
      error: (err) => {
        this.store.dispatch(
          fetchScheduledMessagesFailure({ err: httpErrorMessage(err) })
        );
      },
    });
  }

  search(term: string) {
    this.search$.next(term);
  }
}
