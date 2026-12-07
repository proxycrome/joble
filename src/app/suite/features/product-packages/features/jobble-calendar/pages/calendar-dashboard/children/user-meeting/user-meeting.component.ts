import { Clipboard } from '@angular/cdk/clipboard';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store';
import { ToastrService } from 'ngx-toastr';
import { Subject, take, takeUntil } from 'rxjs';
import {
  IMeeting,
  IMeetingQueryParam,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import { ShareViaSocialMediaService } from 'src/app/suite/features/shared/services/share-via-social-media.service';
import { environment } from 'src/environments/environments';
import { Router } from '@angular/router';
import { CalendarDateService } from 'src/app/suite/features/shared/services/calendar-date.service';
import * as moment from 'moment';

import {
  JP_DAYS_IN_WEEK,
  JpCalendarView,
} from 'src/app/suite/features/shared/models/calendar/calendar-view.model';
import { addYears, endOfDay } from 'date-fns';
import { DateRange } from '@angular/material/datepicker';
import * as MeetingStore from '@store/meeting.store';
import { normalizeTime } from 'src/app/suite/features/shared/components/calendar/utils';
import { Job } from 'src/app/suite/features/shared/models/job/Job';

@Component({
  selector: 'app-user-meeting',
  templateUrl: './user-meeting.component.html',
  styleUrls: ['./user-meeting.component.scss'],
})
export class UserMeetingComponent {
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  private unsubscribe$: Subject<void> = new Subject();
  meetings: IMeeting[] = [];
  userId!: string;
  originalMemberList: any[] = [];
  externalTeamMembers: any[] = [];
  viewDate: Date | any = new Date();
  @Input() locale!: string;
  @Input() type: string = 'general';
  viewDays: number = JP_DAYS_IN_WEEK;

  readonly createListActions = [
    {
      title: 'You have no Meetings',
      link: 'create-meeting',
      imgUrl: 'assets/images/job-calendar/no-meetings.png',
      buttonTitle: 'Create Meetings',
      type: 'meeting',
    },
  ];

  public aiMeetings: any[] = [];
  private readonly editMeetingRoute = '/suite/pkg/calendar/edit-meeting';
  public readonly viewMoreUrl = '/suite/pkg/calendar?activeTab=calender';
  public meetingsFilter: any = [];
  public companyUser: any;
  public dateFilter: any;
  public showSearch: boolean = false;
  public user: any;
  public dateParams: any;

  @Input() view: JpCalendarView = JpCalendarView.Week;
  @Output() currentViewEmitter = new EventEmitter<JpCalendarView>();
  @Input() startsWithToday: boolean = true;
  @Input() prevBtnDisabled: boolean = false;
  @Input() nextBtnDisabled: boolean = false;
  @Input() showToday: boolean = true;
  @Input() useCustomViewTemplate: boolean = false;
  @Input() showCalendarHeader: boolean = true;
  @Input() reset: boolean = false;
  @Input() showDate!: Date;
  minDate: Date = endOfDay(addYears(new Date(), -10));
  maxDate: Date = endOfDay(addYears(new Date(), 1));
  @Output() currentDateEmitter = new EventEmitter<Date>();
  weekStartsOn: number = 1;
  activeDayIsOpen: boolean = true;
  excludeDays: number[] = [];
  dailyDate: any;
  currentPage: number = 0;
  meetingPerPage: number = 4;
  totalPages: number = 1;
  dateRange!: DateRange<Date | null | undefined>;
  public refresh$ = new Subject<void>();
  public unsubscriber = new Subject<void>();
  public unsubscriberRefresh = new Subject<void>();
  public job: Job;

  constructor(
    private toastr: ToastrService,
    private clipboard: Clipboard,
    private store: Store,
    private shareService: ShareViaSocialMediaService,
    private router: Router,
    private calendarService: CalendarDateService
  ) {
    const today = moment(normalizeTime(new Date()));
    this.dateRange = new DateRange(today.toDate(), today.endOf('day').toDate());

    this.job = new Job({
      task: async () => {
        const userId = this.userId;
        const dailyDate = moment(this.dateRange.start).format(
          'YYYY-MM-DDT00:00:00'
        );
        const queryParams: IMeetingQueryParam = {
          dailyDate,
        };

        this.store.dispatch(
          MeetingStore.fetchUserMeetings({
            userId: userId,
            payload: queryParams,
          })
        );

        this.store.dispatch(
          MeetingStore.fetchBookedExternalMeetings({
            userId: userId,
          })
        );
      },
      interval: 60000,
    });
  }

  public ngOnInit(): void {
    this.store
      .select(AuthActions.selectCurrentUser)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((user) => {
        this.userId = user?.Id ?? '';
        this.user = user;

        this.unsubscriber.next();
        this.unsubscriber.complete();
        this.unsubscriber = new Subject<void>();

        this.unsubscriberRefresh.next();
        this.unsubscriberRefresh.complete();
        this.unsubscriberRefresh = new Subject<void>();

        if (user) {
          this.calendarService.data$
            .pipe(takeUntil(this.unsubscriber))
            .subscribe((dailyValue) => {
              const date = moment(dailyValue);
              this.dateRange = new DateRange(
                date.startOf('day').toDate(),
                date.endOf('day').toDate()
              );

              const dailyDate = date.format('YYYY-MM-DDT00:00:00');
              this.dailyDate = dailyDate;
              const queryParams: IMeetingQueryParam = {
                dailyDate,
              };

              // Fetch meetings
              this.store.dispatch(
                MeetingStore.fetchUserMeetings({
                  userId: user.Id,
                  payload: queryParams,
                })
              );
              this.store.dispatch(
                MeetingStore.fetchBookedExternalMeetings({
                  userId: user.Id,
                })
              );
              this.currentPage = 0;
              this.refresh$.next();
            });

          this.refresh$
            .pipe(takeUntil(this.unsubscriberRefresh))
            .subscribe(() => {
              this.store
                .select(
                  MeetingStore.selectMeetingsByUserId(
                    user.Id,
                    user.userProfile.Id,
                    this.dateRange
                  )
                )
                .pipe(takeUntil(this.unsubscribe$))
                .subscribe((meetings) => {
                  this.meetingsFilter = meetings.sort((a: any, b: any) => {
                    const startDateA = moment(
                      a.StartDate || a.SelectedDateAndTime
                    );
                    const startDateB = moment(
                      b.StartDate || b.SelectedDateAndTime
                    );

                    return startDateA.diff(startDateB, 'seconds');
                  });
                  this.aiMeetings = this.meetingsFilter.filter(
                    (e: any) => e.CreatedByAI
                  );
                  // this.currentPage = 0;
                  this.paginate();
                });
            });
        }
      });
    this.refresh$.next();
  }

  // getStartandDueDateRange(startDate: string, dueDate: string) {
  //   return new DateRange(
  //     startDate ? new Date(startDate) : null,
  //     dueDate ? new Date(dueDate) : null
  //   );
  // }

  setStartandDueDate(date: DateRange<Date | null | undefined>) {
    if (!date.start || !date.end) {
      return;
    }

    this.currentPage = 0;
    this.dateRange = date;
    this.refresh$.next();
    this.getMeetingsWithParameters();
  }

  getMeetingsWithParameters() {
    this.currentPage = 0;
    if (this.userId) {
      const endDate = moment(this.dateRange.end).toISOString();
      const startDate = moment(this.dateRange.start).toISOString();

      const queryParams: IMeetingQueryParam = {
        startDate,
        endDate,
      };

      this.store.dispatch(
        MeetingStore.fetchUserMeetings({
          userId: this.userId,
          payload: queryParams,
        })
      );
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
    this.job.stop();
  }

  copyToClipboard(url?: string) {
    if (!url) return;
    this.clipboard.copy(url);
    this.toastr.info('Link copied to clipboard');
  }

  shareUrl(url?: string) {
    if (!url) return;
    this.shareService
      .openShareDialog(url, 'Hi, sharing this meeting link with you')
      .pipe(take(1))
      .subscribe();
  }

  searchMeetings(meeting: string) {
    console.log(meeting);

    if (meeting) {
      this.meetings = this.meetingsFilter.filter((el: any) =>
        el.Name.toLowerCase().includes(meeting.toLowerCase())
      );
    } else {
      this.currentPage = 0;
      this.paginate();
    }
  }

  paginate() {
    const startIndex = this.currentPage * this.meetingPerPage;
    const endIndex = startIndex + this.meetingPerPage;
    this.totalPages = Math.ceil(
      this.meetingsFilter.length / this.meetingPerPage
    );
    this.meetings = this.meetingsFilter.slice(startIndex, endIndex);
  }

  trackFnBy(index: number) {
    return index;
  }

  viewCalendar() {
    this.router.navigate(['/suite/pkg/calendar'], {
      queryParams: { activeTab: 'calender' },
    });
  }

  searchUpdate(data: any) {
    this.showSearch = data;
  }

  nextProfiles(): void {
    if (!this.isLastPage()) {
      this.currentPage++;
      this.paginate();
    }
  }

  prevProfiles(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.paginate();
    }
  }

  isLastPage(): boolean {
    return (
      (this.currentPage + 1) * this.meetingPerPage >= this.meetingsFilter.length
    );
  }
}
