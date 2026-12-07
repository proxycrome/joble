import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import * as moment from 'moment';
import { Subject, map, takeUntil, tap } from 'rxjs';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { environment } from 'src/environments/environments';
import * as AuthActions from '@store/auth.store';
import { MeetingDetailsComponent } from '../../../../../modals/meeting-details/meeting-details.component';
import { AiScheduleMessageService } from 'src/app/suite/features/shared/services/ai-schedule-message.service';
import { AvatarCharacterModel } from 'src/app/suite/features/shared/models/ai-models/avatar-character';
import * as aiActions from '@store/ai-avatar.store';

// Helper function to get start of the day
function getStartOfDay(): Date {
  return new Date();
  // const now = new Date();
  // return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
}

// Helper function to get start and end of the week (assuming week starts on Sunday)
function getWeekRange(): { startOfWeek: Date; endOfWeek: Date } {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0 is Sunday, 1 is Monday, etc.

  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - dayOfWeek);
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(endOfWeek.getDate() + 6); // Add 6 days to get the end of the week
  endOfWeek.setHours(23, 59, 59, 999); // Set time to the end of the day

  return { startOfWeek, endOfWeek };
}

function getMonthRange(): { startOfMonth: Date; endOfMonth: Date } {
  const now = new Date();
  const startOfMonth = new Date(
    now.getFullYear(),
    now.getMonth(),
    1,
    0,
    0,
    0,
    0
  );

  const endOfMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0,
    0,
    0,
    0,
    0
  );
  endOfMonth.setDate(endOfMonth.getDate() - 1); // Subtract 1 day to get the last day of the month

  return { startOfMonth, endOfMonth };
}

@Component({
  selector: 'app-ai-chat-notification',
  templateUrl: './ai-chat-notification.component.html',
  styleUrls: ['./ai-chat-notification.component.scss'],
})
export class AiChatNotificationComponent implements OnInit {
  @Output() fieldValue = new EventEmitter();
  @Input() meetings: any[] = [];

  readonly meetingRange$ = this.meetingService
    .getMeetingRange()
    .pipe(
      map((data) => data.map(({ id: id, title: value }) => ({ id, value })))
    );

  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly imgBaseUrl: string = environment.assetsImagesBaseUrl;

  readonly tabLinks = [
    {
      title: 'Upcoming',
      id: 'upcoming',
      route: '',
      canBeCreated: false,
    },
    {
      title: 'Past',
      id: 'past',
      route: '',
      canBeCreated: true,
    },
    {
      title: 'Predictions',
      id: 'predictions',
      route: '',
      canBeCreated: true,
    },
  ];

  readonly buttons = [
    {
      title: 'Schedule Meeting',
      message:
        'Hey Britney, schedule a new meeting and find the best time for me to attend the meeting. priority mid',
    },
    {
      title: 'Manage Task',
      message: 'Hey Britney, create a to-do for',
    },
    {
      title: 'Send Reminders',
      message: 'Hey Britney, send a reminder for me',
    },
    {
      title: 'Send Emails',
      message: 'Hey Britney, send a new email for me',
    },
  ];
  avatarCharacter!: AvatarCharacterModel | null;
  activeLink = this.tabLinks[0];
  private unsubscribe$: Subject<void> = new Subject();
  user: any;

  upcomingMeetings: any;
  pastMeetings: any;
  userId!: string;
  filterValue: number = 1;

  categorizedEvents: any = {
    todayEvents: [],
    thisWeekEvents: [],
    thisMonthEvents: [],
    beforeToday: [],
    beforeThisWeek: [],
    beforeThisMonth: [],
  };

  constructor(
    private meetingService: MeetingService,
    private router: Router,
    private route: ActivatedRoute,
    private dialog: MatDialog,
    private store: Store,
    private aiMessageService: AiScheduleMessageService
  ) {
    this.store
      .select(AuthActions.selectCurrentUserProfile)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((el: any) => {
        this.user = el;
        this.userId = el.Id;
      });

    this.store
      .select(aiActions.selectAvatar)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((avatar: any) => {
        this.avatarCharacter = avatar;
      });
  }

  ngOnInit(): void {
    this.route.queryParams
      .pipe(
        takeUntil(this.unsubscribe$),
        tap((params) => {
          if (params && params?.['activeTab']) {
            this.activeLink =
              this.tabLinks.find((link) => link.id === params['activeTab']) ||
              this.tabLinks[0];
          } else {
            this.activeLink = this.tabLinks[0];
          }
        })
      )
      .subscribe();

    this.categorizeEvents();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  sendMessage(data: any): void {
    this.aiMessageService.subject.next(data.message);
  }

  updateFrequencies(val: any) {
    this.filterValue = val?.id;
    this.filterbyDate();
  }

  selectedTab(activeTab: string) {
    this.router.navigate([], {
      queryParams: {
        activeTab,
      },
      relativeTo: this.route,
    });
  }

  // Function to categorize events based on time periods
  categorizeEvents(): any {
    const today = getStartOfDay();
    const thisWeek = getWeekRange();
    const thisMonth = getMonthRange();

    for (const event of this.meetings) {
      const eventDate = new Date(event.StartDate);

      // Categorize today's events

      if (
        eventDate >= today &&
        eventDate < new Date(today.getTime() + 24 * 60 * 60 * 1000)
      ) {
        this.categorizedEvents.todayEvents.push(event);
      }
      if (
        eventDate >= thisWeek.startOfWeek &&
        eventDate <= thisWeek.endOfWeek
      ) {
        this.categorizedEvents.thisWeekEvents.push(event);
      }
      if (
        eventDate >= thisMonth.startOfMonth &&
        eventDate <= thisMonth.endOfMonth
      ) {
        this.categorizedEvents.thisMonthEvents.push(event);
      }

      // Categorize past events
      if (eventDate < today && eventDate >= thisWeek.startOfWeek) {
        this.categorizedEvents.beforeToday.push(event);
      }
      if (
        eventDate < thisWeek.startOfWeek &&
        eventDate >= thisMonth.startOfMonth
      ) {
        this.categorizedEvents.beforeThisWeek.push(event);
      }
      if (eventDate < thisMonth.startOfMonth) {
        this.categorizedEvents.beforeThisMonth.push(event);
      }
    }

    this.filterbyDate();
  }

  filterbyDate() {
    if (this.filterValue == 1) {
      this.upcomingMeetings = this.categorizedEvents.todayEvents;
      this.pastMeetings = this.categorizedEvents.beforeToday;
    }

    if (this.filterValue == 2) {
      this.upcomingMeetings = this.categorizedEvents.thisWeekEvents;
      this.pastMeetings = this.categorizedEvents.beforeThisWeek;
    }
    if (this.filterValue == 3) {
      this.upcomingMeetings = this.categorizedEvents.thisMonthEvents;
      this.pastMeetings = this.categorizedEvents.beforeThisMonth;
    }
  }

  openMeetingDetails(event: any) {
    const meeting = {
      id: event.Id,
      start: new Date(event.StartDate),
      end: event.EndTime,
      title: event.Name || 'N/A',
      isClickable: true,
      type: 'meeting',
      isDisabled: false,
      draggable: false,
      resizable: {
        beforeStart: true,
        afterEnd: true,
      },
      meta: {
        ...event,
        subtitle: `${event.MeetingId} - ${event.MeetingDuration}`,
      },
    };
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.width = '500px';
    // dialogConfig.maxWidth = '100%';
    // dialogConfig.backdropClass = 'back-drop'
    dialogConfig.panelClass = 'custom-popup-child';
    dialogConfig.data = {
      event: meeting,
      userID: this.userId,
      user: this.user,
    };
    this.dialog.open(MeetingDetailsComponent, dialogConfig);
  }
}
