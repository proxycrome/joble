import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { ActivityTypes } from '../../model/activity';
import { environment } from 'src/environments/environments';
import { ChatActivityModel } from 'src/app/suite/features/shared/models/chat/chat-activity';
import { Subject, debounceTime, takeUntil } from 'rxjs';
import { ChatService } from 'src/app/suite/features/shared/services/chat.service';
import { Store } from '@ngrx/store';
import * as ChatActivityStore from '@store/chat-activity.store';

@Component({
  selector: 'app-activity-feed',
  templateUrl: './activity-feed.component.html',
  styleUrls: ['./activity-feed.component.scss'],
})
export class ActivityFeedComponent
  implements OnInit, OnChanges, OnDestroy, AfterViewInit
{
  @Input() groupedActivities: {
    [x: string]: ChatActivityModel[];
  } = {};
  @Input() activityType!: ActivityTypes;
  @Output() onGotoChat = new EventEmitter<ChatActivityModel>();
  @ViewChild('scrollPane', { static: false }) scrollPane = new ElementRef<any>(
    ''
  );

  iconBaseUrl = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;
  ActivityTypes = ActivityTypes;
  dateGroups: any = [];
  loadActivities$ = new Subject<void>();
  page = 1;
  pageSize = 20;
  unsubscriber = new Subject<void>();

  constructor(private readonly store: Store) {}

  ngAfterViewInit(): void {}

  ngOnInit(): void {
    this.dateGroups = Object.keys(this.groupedActivities);
    this.loadActivities$
      .pipe(takeUntil(this.unsubscriber))
      .pipe(debounceTime(2000))
      .subscribe(() => {
        this.loadActivities();
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    const groupedActivities = changes['groupedActivities'].currentValue;

    if (groupedActivities) {
      this.dateGroups = Object.keys(groupedActivities);
    }
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get hasData() {
    return this.dateGroups.length > 0;
  }

  trackByID(index: any, item: ChatActivityModel) {
    return item.id;
  }

  trackByIndex(index: any, item: any) {
    return index;
  }

  getChatId(message: any) {
    return typeof message.chat === 'string' ? message.chatId : message.chat.id;
  }

  // canShowHeader(activities: ChatActivityModel[], index: number) {
  //   const prevActivity = activities[index - 1];
  //   const currentActivity = activities[index];
  //   if (!prevActivity) return true;
  //   return prevActivity.chat.id !== currentActivity.chat.id;
  // }

  gotoChat(activity: ChatActivityModel) {
    this.onGotoChat.emit(activity);
  }

  onScroll(event: Event) {
    const element = this.scrollPane.nativeElement as HTMLElement;
    const height = Math.ceil(
      Math.abs(element.scrollTop) + element.offsetHeight + 100
    );
    const scrollHeight = element.scrollHeight;
    if (height >= scrollHeight) {
      this.loadActivities$.next();
    }
  }

  loadActivities() {
    const activityType =
      this.activityType !== ActivityTypes.ALL ? this.activityType : undefined;

    this.store.dispatch(
      ChatActivityStore.fetchChatActivities({
        page: ++this.page,
        pageNumber: this.pageSize,
        activityType,
      })
    );
  }
}
