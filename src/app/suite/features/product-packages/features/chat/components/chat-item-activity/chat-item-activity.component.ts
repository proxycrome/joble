import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { ChatSocketService } from '../../services/chat.socket.service';
import { JobChatDashboardViews } from '../../model/job-chat-dashboard-views';
import { ActivatedRoute, Router } from '@angular/router';
import { CHAT_BASE_URL } from 'src/app/suite/features/shared/constants/chat';
import { environment } from 'src/environments/environments';
import { Store } from '@ngrx/store';
import * as ChatActivityActions from '@store/chat-activity.store';

@Component({
  standalone: true,
  imports: [CommonModule],
  selector: 'app-chat-item-activity',
  templateUrl: './chat-item-activity.component.html',
  styleUrls: ['./chat-item-activity.component.scss'],
})
export class ChatItemActivityComponent implements OnInit, OnDestroy {
  activeChatId = '';
  activityUnReadCount = 0;
  iconBaseUrl = environment.assetsIconsBaseUrl;
  unsubscriber = new Subject<void>();

  constructor(
    private activatedRoute: ActivatedRoute,
    private chatSocketService: ChatSocketService,
    private router: Router,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.chatSocketService.activeChatId$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((id) => (this.activeChatId = id));

    this.store
      .select(ChatActivityActions.selectUnReadCount)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((count) => {
        this.activityUnReadCount = count;
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get isActive() {
    return this.activeChatId === JobChatDashboardViews.Activities;
  }

  get activityUnReadCountMsg() {
    return this.activityUnReadCount >= 10
      ? `+9`
      : `${this.activityUnReadCount}`;
  }

  gotoActivities() {
    this.router.navigateByUrl(
      `${CHAT_BASE_URL}/${JobChatDashboardViews.Activities}`
    );
  }
}
