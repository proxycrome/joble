import {
  Component,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { environment } from 'src/environments/environments';
import { ActivityTypes } from '../../model/activity';
import { ChatService } from 'src/app/suite/features/shared/services/chat.service';
import * as ChatActivityActions from '@store/chat-activity.store';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import { ChatActivityModel } from 'src/app/suite/features/shared/models/chat/chat-activity';
import { ChatSocketService } from '../../services/chat.socket.service';
import { JobChatDashboardViews } from '../../model/job-chat-dashboard-views';

@Component({
  selector: 'app-activities',
  templateUrl: './activities.component.html',
  styleUrls: ['./activities.component.scss'],
})
export class ActivitiesComponent implements OnInit, OnDestroy {
  @Output() onGotoChat = new EventEmitter<ChatActivityModel>();
  @Output() goBack = new EventEmitter<void>();

  selectedIndex = 0;
  iconBaseUrl = environment.assetsIconsBaseUrl;
  ActivityTypes = ActivityTypes;
  activities: { [x: string]: ChatActivityModel[] } = {};
  mentions: { [x: string]: ChatActivityModel[] } = {};
  reactions: { [x: string]: ChatActivityModel[] } = {};
  invites: { [x: string]: ChatActivityModel[] } = {};
  DB: { [x: string]: { [x: string]: ChatActivityModel[] } } = {
    [ActivityTypes.ALL]: {},
    [ActivityTypes.MENTION]: {},
    [ActivityTypes.REACTION]: {},
    [ActivityTypes.INVITE]: {},
  };
  tabs = [
    {
      name: 'All',
      icon: 'discover-no-fill.svg',
      activityType: ActivityTypes.ALL,
    },
    {
      name: 'Mentions',
      icon: 'at-symbol-no-fill.svg',
      activityType: ActivityTypes.MENTION,
    },
    {
      name: 'Reactions',
      icon: 'emoji-no-fill.svg',
      activityType: ActivityTypes.REACTION,
    },
    {
      name: 'Invites',
      icon: 'profile-add-no-fill.svg',
      activityType: ActivityTypes.INVITE,
    },
  ];
  unReadCount = 0;
  unsubscriber = new Subject<void>();

  constructor(
    private chatSocketService: ChatSocketService,
    private store: Store
  ) {}

  ngOnDestroy(): void {
    this.store.dispatch(
      ChatActivityActions.updateUnReadCount({
        count: 0,
      })
    );
  }

  ngOnInit(): void {
    this.store.dispatch(ChatActivityActions.resetChatActivityState());
    this.store
      .select(ChatActivityActions.selectAllChatActivitiesGroupedByDate)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((activities) => {
        this.DB[ActivityTypes.ALL] = activities;
      });

    this.store
      .select(ChatActivityActions.selectAllMentionActivitiesGroupedByDate)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((mentions) => {
        this.DB[ActivityTypes.MENTION] = mentions;
      });

    this.store
      .select(ChatActivityActions.selectAllReactionActivitiesGroupedByDate)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((reactions) => {
        this.DB[ActivityTypes.REACTION] = reactions;
      });

    this.store
      .select(ChatActivityActions.selectAllInviteActivitiesGroupedByDate)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((invites) => {
        this.DB[ActivityTypes.INVITE] = invites;
      });

    this.store
      .select(ChatActivityActions.selectUnReadCount)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((count) => {
        this.unReadCount = count;
      });

    setTimeout(() => {
      this.store.dispatch(
        ChatActivityActions.updateUnReadCount({
          count: 0,
        })
      );
    }, 100);

    this.chatSocketService.activeChatId$.next(JobChatDashboardViews.Activities);
  }

  loadActivities() {
    this.store.dispatch(
      ChatActivityActions.fetchChatActivities({ page: 1, pageNumber: 20 })
    );
  }

  gotoChat(activity: ChatActivityModel) {
    this.onGotoChat.emit(activity);
  }

  trackByIndex(index: number, item: any) {
    return index;
  }

  onGoBack() {
    this.goBack.emit();
  }
}
