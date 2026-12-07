import {
  AfterViewInit,
  Component,
  ContentChild,
  Directive,
  ElementRef,
  EventEmitter,
  Inject,
  Input,
  LOCALE_ID,
  OnChanges,
  Output,
  SimpleChanges,
  TemplateRef,
} from '@angular/core';
import {
  JpCalendarEvent,
  JpCalendarView,
  JpDateAdapter,
  JpSchedulerViewDay,
  JpSchedulerViewHour,
  JpSchedulerViewHourSegment,
  JP_DAYS_IN_WEEK,
  JpHourSegments,
  IJpCalendarEventEmitter,
} from 'src/app/suite/features/shared/models/calendar/calendar-view.model';
import { addYears, endOfDay } from 'date-fns';
import {
  subPeriod,
  addPeriod,
  endOfPeriod,
  startOfPeriod,
  SchedulerEventTimesChangedEvent,
} from 'angular-calendar-scheduler';
import { Subject, take, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environments';
import { WeekView, WeekViewHourSegment } from 'calendar-utils';
import { CalendarDateService } from 'src/app/suite/features/shared/services/calendar-date.service';
import {
  CalendarEvent,
  CalendarEventTimesChangedEvent,
  CalendarWeekViewBeforeRenderEvent,
} from 'angular-calendar';
import { addHours, startOfDay } from 'date-fns';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store';
import { Router } from '@angular/router';
import { addMinutes } from 'date-fns';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import * as moment from 'moment';
import { MeetingModalComponent } from '../../../../modals/meeting-modal/meeting-modal.component';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import { updateTodo } from '@store/todo.store';
import { TodoModel } from 'src/app/suite/features/shared/models/project/todo.model';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { normalizeTime } from 'src/app/suite/features/shared/components/calendar/utils';
import {
  BookedExternalMeeting,
  IMeeting,
  UpdateOrRescheduleSubsequentMeetingRequest,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { ISO_DATETIME_FORMAT } from 'src/app/suite/features/shared/constants/calendar';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { updateMeeting } from '@store/meeting.store';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';
import { selectAllTeamMembersByEmails } from '@store/team-member.store';

@Directive({
  selector: '[calendarViewCustomViewTemplate]',
})
export class CalendarViewCustomViewTemplateDirective {
  constructor(public templateRef: TemplateRef<unknown>) {}
}
@Directive({
  selector: '[calendarViewCustomCellTemplate]',
})
export class CalendarViewCustomCellTemplateDirective {
  constructor(public templateRef: TemplateRef<unknown>) {}
}

@Component({
  selector: 'app-calendar-view',
  templateUrl: './calendar-view.component.html',
  styleUrls: ['./calendar-view.component.scss'],
})
export class CalendarViewComponent implements AfterViewInit, OnChanges {
  @ContentChild(CalendarViewCustomCellTemplateDirective)
  customCellTemplateContent!: CalendarViewCustomCellTemplateDirective;

  @ContentChild(CalendarViewCustomViewTemplateDirective)
  customViewTemplateContent!: CalendarViewCustomViewTemplateDirective;

  @Output() selectedWeekEventEmitter =
    new EventEmitter<IJpCalendarEventEmitter>();
  @Output() currentDateEmitter = new EventEmitter<Date>();
  @Output() currentViewEmitter = new EventEmitter<JpCalendarView>();
  @Output() currentViewExternalEmitter = new EventEmitter<JpCalendarView>();

  @Output() emptyclick: EventEmitter<any> = new EventEmitter<any>();

  @Input() eventsData: JpCalendarEvent[] = [];
  @Input() view: JpCalendarView = JpCalendarView.Day;
  @Input() prevBtnDisabled: boolean = false;
  @Input() nextBtnDisabled: boolean = false;
  @Input() locale!: string;
  @Input() startsWithToday: boolean = true;
  @Input() isExternalCalendar: boolean = false;
  @Input() showToday: boolean = true;
  @Input() showViewSelection: boolean = true;
  @Input() useCustomViewTemplate: boolean = false;
  @Input() showCalendarHeader: boolean = true;
  @Input() reset: boolean = false;
  @Input() showDate!: Date;
  @Input() type: string = 'general';
  @Input() calendarStartDate = new Date();

  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;

  CalendarView = JpCalendarView;
  viewDate: Date = new Date();
  viewDays: number = JP_DAYS_IN_WEEK;
  minDate: Date = endOfDay(addYears(new Date(), -10));
  maxDate: Date = endOfDay(addYears(new Date(), 1));
  eventSnapSize: number = 1;
  weekStartsOn: number = 1;
  activeDayIsOpen: boolean = true;
  excludeDays: number[] = [];
  dayStartHour: number = 0;
  dayEndHour: number = 23;

  private unsubscribe$: Subject<void> = new Subject();

  dayModifier!: Function;
  hourModifier!: Function;
  segmentModifier!: Function;
  eventModifier!: Function;
  refresh$ = new Subject<void>();

  ///new variables
  hourSegmentHeight: number = 60;
  hourSegment: number = 1;

  userId: any;
  startDate!: Date;
  minutesFromTop: any[] = [];
  selectedDay: any;
  isFirstTimeLoad = true;
  refreshCalendar = new Subject<void>();
  currentUser?: UserModel | null;

  constructor(
    @Inject(LOCALE_ID) localeValue: string,
    private dateAdapter: JpDateAdapter,
    private calendarService: CalendarDateService,
    private meetingService: MeetingService,
    private toastr: ToastrService,
    private store: Store,
    private router: Router,
    private dialog: MatDialog,
    private elementRef: ElementRef,
    private todoService: TodoService,
    private notifier: NotifierService
  ) {
    if (!this.locale) {
      this.locale = localeValue || 'en';
    }

    this.dayModifier = ((day: JpSchedulerViewDay): void => {
      day.cssClass = this.isDateValid(day.date) ? '' : 'cal-disabled';
    }).bind(this);

    this.hourModifier = ((hour: JpSchedulerViewHour): void => {
      hour.cssClass = this.isDateValid(hour.date) ? '' : 'cal-disabled';
    }).bind(this);

    this.segmentModifier = ((segment: JpSchedulerViewHourSegment): void => {
      segment.isDisabled = !this.isDateValid(segment.date);
    }).bind(this);

    this.eventModifier = ((event: JpCalendarEvent): void => {
      event.isDisabled = !this.isDateValid(event.start);
    }).bind(this);

    this.adjustViewDays();
    this.dateOrViewChanged();
  }

  ngOnInit(): void {
    this.calendarStartDate = this.calendarStartDate || new Date();
    this.setCalendarDate(this.calendarStartDate);
    this.calendarService.viewdata$.subscribe((res: any) =>
      this.changeView(res)
    );

    this.initTenantUsers();
    this.store
      .select(AuthActions.selectCurrentUser)
      .subscribe((user) => (this.currentUser = user));
  }

  private initTenantUsers() {
    this.store
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((comp: any) => {
        this.userId = comp.user.Id;
      });
  }

  ngAfterViewInit() {
    // if (this.router.url.includes('activeTab=calendar')) {
    //   const parent: any = document.querySelector('.calendar-frame');
    //   const target: any = document.querySelector('.cal-current-time-marker');
    //   parent.scrollTop = target.offsetTop - 100;  // Scroll parent directly
    // }
    this.scrollToCurrentTime();
  }

  adjustViewDays(): void {
    const currentWidth: number = window.innerWidth;
    if (currentWidth <= 450) {
      this.viewDays = 1;
    } else if (currentWidth <= 768) {
      this.viewDays = 3;
    } else {
      this.viewDays = JP_DAYS_IN_WEEK;
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['reset']?.currentValue) {
      this.eventsData = changes['eventsData'].currentValue;
    }
    if (changes['showDate']?.currentValue) {
      let day = {
        label: 'Day',
        value: JpCalendarView.Day,
      };
      this.changeView(day.value);
      this.changeDate(changes['showDate'].currentValue);
      this.refresh$.next();
    }
  }

  changeDate(date: Date): void {
    this.viewDate = date;
    this.dateOrViewChanged();
  }

  changeExternalView(view: JpCalendarView) {
    if(this.isExternalCalendar){
      this.view = view;
      this.currentViewExternalEmitter.emit(this.view);
      this.dateOrViewChanged()
    }
  }

  changeView(view: JpCalendarView): void {
    if (this.isExternalCalendar) {
      return;
    }

    this.view = view;
    this.currentViewEmitter.emit(this.view);
    this.dateOrViewChanged();
  }

  dateOrViewChanged(): void {
    if (this.startsWithToday) {
      this.prevBtnDisabled = !this.isDateValid(
        subPeriod(this.dateAdapter, JpCalendarView.Day, this.viewDate, 1)
      );
      this.nextBtnDisabled = !this.isDateValid(
        addPeriod(this.dateAdapter, JpCalendarView.Day, this.viewDate, 1)
      );
    } else {
      this.prevBtnDisabled = !this.isDateValid(
        endOfPeriod(
          this.dateAdapter,
          JpCalendarView.Day,
          subPeriod(this.dateAdapter, JpCalendarView.Day, this.viewDate, 1)
        )
      );
      this.nextBtnDisabled = !this.isDateValid(
        startOfPeriod(
          this.dateAdapter,
          JpCalendarView.Day,
          addPeriod(this.dateAdapter, JpCalendarView.Day, this.viewDate, 1)
        )
      );
    }

    if (this.viewDate < this.minDate) {
      this.changeDate(this.minDate);
    } else if (this.viewDate > this.maxDate) {
      this.changeDate(this.maxDate);
    }

    this.currentDateEmitter.emit(this.viewDate);
  }

  setCalendarDate(date: any) {
    this.calendarService.datesubject.next(date);
    this.viewDate = date;

    this.prevBtnDisabled = !this.isDateValid(
      subPeriod(this.dateAdapter, JpCalendarView.Day, this.viewDate, 1)
    );
    this.nextBtnDisabled = !this.isDateValid(
      addPeriod(this.dateAdapter, JpCalendarView.Day, this.viewDate, 1)
    );

    this.currentDateEmitter.emit(date);
  }

  dayHeaderClicked(day: JpSchedulerViewDay): void {}

  hourClicked(hour: JpSchedulerViewHour): void {}

  segmentClicked(action: string, segment: JpSchedulerViewHourSegment): void {}

  selectedEvent(event: unknown): void {
    this.selectedWeekEventEmitter.emit(event as IJpCalendarEventEmitter);
  }

  eventTimesChanged({
    event,
    newStart,
    newEnd,
    type,
  }: SchedulerEventTimesChangedEvent): void {
    const ev = this.eventsData.find(
      (e) => e.id === event.id
    ) as JpCalendarEvent;
    ev.start = newStart;
    ev.end = newEnd;
    this.refresh$.next();
  }

  private isDateValid(date: Date): boolean {
    return true;
  }

  onEmptySlotClicked(mouseEvent: any) {
    this.emptyclick.emit(mouseEvent);
  }

  eventTimeChanged(meta: CalendarEventTimesChangedEvent): void {
    const { event } = meta;
    if ('type' in event) {
      switch (event.type) {
        case 'todo':
          this.updateTodo(meta);
          break;
        case 'meeting':
          this.updateMeeting(meta);
          break;
      }
    }
  }

  dragStartEvent!: JpCalendarEvent | any;
  @Output() dragStartEventEmitter = new EventEmitter<JpCalendarEvent>();

  isDragging: boolean = false;
  @Output() isDraggingEmitter = new EventEmitter<boolean>(this.isDragging);
  @Output() completeDraggingEmitter = new EventEmitter<JpCalendarEvent>();

  startDrag(event: MouseEvent): void {
    this.minutesFromTop = [];

    const start = this.getDateFromMouseEvent(event);
    this.dragStartEvent = {
      title: 'New Event',
      start: start,
      end: addMinutes(start, 30), // default to 30-minute duration
      draggable: true,
      id: '',
      type: 'new',
      color: {
        primary: '#f6d8ff',
        secondary: '',
      },
      resizable: {
        beforeStart: true,
        afterEnd: true,
      },
    };
    this.isDragging = true;
    this.eventsData.push(this.dragStartEvent);
  }

  startWeeklyDrag(day: WeekViewHourSegment): void {
    const year = new Date(day?.date).getFullYear();
    const month = new Date(day?.date).getMonth();
    const startday = new Date(day?.date).getDay();

    this.startDate = new Date(`${year}/${month + 1}/${startday + 1}`);
    console.log(day);
    this.minutesFromTop = [];
    const start = day?.date;
    this.dragStartEvent = {
      title: 'New Event',
      start: start,
      end: addMinutes(start, 30), // default to 30-minute duration
      draggable: true,
      id: '',
      type: 'new',
      color: {
        primary: '#f6d8ff',
        secondary: '',
      },
      resizable: {
        beforeStart: true,
        afterEnd: true,
      },
    };
    this.isDragging = true;
    this.eventsData.push(this.dragStartEvent);
  }

  onMouseMove(event: MouseEvent): void {
    if (this.isDragging && this.dragStartEvent) {
      const end = this.getDateFromMouseEvent(event);
      const meetingDuration = moment(end).diff(
        moment(this.dragStartEvent.end),
        'minutes'
      );

      this.dragStartEvent.end = end;
      const events = this.eventsData;
      const existingEvents = events.filter((e) => e?.id);
      existingEvents.push(this.dragStartEvent);
      this.eventsData = existingEvents;
    }
  }

  onWeeklyMouseMove(day: WeekViewHourSegment): void {
    if (this.isDragging && this.dragStartEvent) {
      this.minutesFromTop.push(...[0, 0, 0]);
      console.log(day.date);
      const end = day.date;
      this.dragStartEvent.end = end;
      const events = this.eventsData;
      const existingEvents = events.filter((e) => e?.id);
      existingEvents.push(this.dragStartEvent);
      this.eventsData = existingEvents;
    }
  }

  endDrag(): void {
    if (
      this.isDragging &&
      this.dragStartEvent &&
      this.minutesFromTop.length > 5
    ) {
      this.newMeeting(this.dragStartEvent);
    }
    const events = this.eventsData;
    this.eventsData = events.filter((e) => e?.id);

    this.dragStartEvent = null;
    this.isDragging = false;
    this.minutesFromTop = [];
  }

  getDateFromMouseEvent(event: MouseEvent): Date {
    // Convert mouse event coordinates to date-time in the calendar
    const calendarEl = event.currentTarget as HTMLElement;

    const calendarRect = calendarEl.getBoundingClientRect();
    const hourHeight = 60; // Adjust according to your calendar's hour segment height
    let clientY = event.clientY;
    let top = calendarRect.top;
    let minutesFromTop = clientY - top;

    if (this.view == 'week') {
      // clientY = event.clientY - 47
      // top = calendarRect.top - 48
      // minutesFromTop -= 47;
    }
    // let minutesFromTop = clientY - top;

    this.minutesFromTop.push(minutesFromTop);

    const hours = Math.floor(minutesFromTop / hourHeight);
    const minutes = Math.floor(
      (minutesFromTop % hourHeight) / (hourHeight / 60)
    );
    const date = new Date(this.startDate || this.viewDate);
    date.setHours(hours, minutes, 0, 0);
    return date;
  }

  minutesDifference(date1: Date, date2: Date): number {
    const diffInMs = Math.abs(date2.getTime() - date1.getTime());
    const diffInMinutes = Math.floor(diffInMs / 60000);
    return diffInMinutes;
  }

  newMeeting(event: any) {
    const startDate = normalizeTime(event?.start || new Date());
    const endDate = normalizeTime(
      event?.end || moment().add(30, 'minutes').toDate()
    );
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.minWidth = '90vw';
    dialogConfig.maxWidth = '90vw';
    dialogConfig.panelClass = 'custom-popup-child';
    if (event.start) {
      dialogConfig.data = {
        title: event?.title,
        startDate,
        duration: this.minutesDifference(startDate, endDate),
      };
    }

    this.dialog
      .open(MeetingModalComponent, dialogConfig)
      .afterClosed()
      .subscribe((el: any) => {
        if (el) {
          this.calendarService.newmeetingsubject.next(true);
        }
      });
  }

  beforeViewRender(event: CalendarWeekViewBeforeRenderEvent): void {
    // The event contains the full view, including all days
    // You can access the days and modify them if necessary
    event.period.events.forEach((day) => {
      // Use this logic to get the `day` objects you want
      // For example, storing the selected day
      if (this.isDaySelected(day)) {
        this.selectedDay = day;
      }
    });
  }

  // Helper function to check if a day is selected
  isDaySelected(day: any): boolean {
    // You can add custom logic to select specific days
    return true; // Defaulting to true for now
  }

  scrollToCurrentTime() {
    if (moment().isSame(this.calendarStartDate, 'day')) {
      const selector = '.cal-hour';
      const hour = new Date().getHours();
      setTimeout(() =>
        this.elementRef.nativeElement
          .querySelectorAll(selector)
          [hour]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      );
    }
  }

  updateMeeting({ event, newStart, newEnd }: CalendarEventTimesChangedEvent) {
    if (!this.currentUser) return;
    const meeting: IMeeting | BookedExternalMeeting = event.meta;

    if ('ExternalMeeting' in meeting) return;

    const isOwner = meeting.CreatedBy === this.currentUser.Id;
    const date = normalizeTime(newStart);
    const StartDate = moment(date).format(ISO_DATETIME_FORMAT);
    const EndDate = moment(date)
      .add(meeting.MeetLength, 'minutes')
      .format(ISO_DATETIME_FORMAT);
    event.start = new Date(StartDate);
    event.end = new Date(EndDate);
    this.refreshCalendar.next();
    if (isOwner) {
      const isSubsequentMeeting = !!(meeting.SubsequentMeetingDates || [])[0];
      const invitedMembers: any[] = event.meta.Members || [];

      if (isSubsequentMeeting) {
        return this.updateSubsequentMeeting({
          meeting,
          StartDate,
          EndDate,
          event,
        });
      }

      this.store
        .select(
          selectAllTeamMembersByEmails(invitedMembers.map((d) => d.Email))
        )
        .pipe(take(1))
        .subscribe((members) => {
          this.updateInternalMeeting({
            meeting,
            StartDate,
            EndDate,
            event,
            members,
          });
        });
    } else {
      this.proposeNewMeetingDateAndTime({ meeting, StartDate, EndDate, event });
    }
  }

  updateTodo({ event, newStart, newEnd }: CalendarEventTimesChangedEvent) {
    newStart = normalizeTime(newStart);
    const todo: TodoModel & { EndTime: Date } = event.meta;
    const [hourStr, minuteStr] = todo.Duration.split(' ');
    const hours = Number(hourStr.replaceAll('h', ''));
    const minutes = Number(minuteStr.replaceAll('m', ''));

    const formData = new FormData();
    const endDate = moment(newStart)
      .add(hours, 'hours')
      .add(minutes, 'minutes')
      .format('YYYY-MM-DDTHH:mm:ss');
    formData.append('TodoSummary', todo.TodoSummary);
    formData.append(
      'StartDateAndTime',
      moment(newStart).format('YYYY-MM-DDTHH:mm:ss')
    );
    formData.append('UserId', this.userId);
    formData.append('TimeEstimate', todo.Duration);
    formData.append('EndTime', endDate);
    formData.append('EndDate', endDate);
    formData.append('DueDate', endDate);

    console.log(todo);

    todo.StartDateAndTime = newStart;
    event.start = newStart;
    event.end = new Date(endDate);
    this.refreshCalendar.next();
    this.store.dispatch(
      updateTodo({ update: formData, id: todo.Id, isAlertEnabled: true })
    );
  }

  proposeNewMeetingDateAndTime({
    meeting,
    StartDate,
    EndDate,
    event,
  }: {
    meeting: IMeeting | BookedExternalMeeting;
    StartDate: string;
    EndDate: string;
    event: CalendarEvent;
  }) {
    if (!this.currentUser) return;
    this.meetingService
      .proposeNewDateAndTimeForMeeting({
        MeetingId: meeting.Id,
        NewProposedEndDateAndTime: EndDate,
        NewProposedStartDateAndTime: StartDate,
        Reason: 'Change time',
        RequesterEmail: this.currentUser.Email,
      })
      .subscribe({
        next: (res) => {
          this.calendarService.newmeetingsubject.next(true);
          this.toastr.success('New meeting time proposed to the creator.');
        },
        error: (err) => {
          this.toastr.error(httpErrorMessage(err), 'Oops!');
        },
      });

    this.refreshCalendar.next();
  }

  updateSubsequentMeeting({
    StartDate,
    EndDate,
    meeting,
    event,
  }: {
    StartDate: string;
    EndDate: string;
    meeting: IMeeting;
    event: CalendarEvent;
  }) {
    const payload: UpdateOrRescheduleSubsequentMeetingRequest = {
      EndTime: EndDate,
      ExternalTeamMemberEmails: meeting.ExternalMembers,
      Frequency: meeting.Frequency,
      InvitedUsers: (meeting.Members ?? []).map((a: any) => a.Id || a.id),
      MakeSchdulePrivate: meeting.MakeSchdulePrivate,
      MeetingDuration: meeting.MeetingDuration,
      Name: meeting.Name,
      NotifyMeInMinutes: meeting.NotifyMeInMinutes,
      StartDate,
      SubsequentMeetingId: meeting.fID ?? meeting.Id,
      UserId: this.userId,
    };

    this.notifier.loading.next(true);
    this.meetingService.updateOrRescheduleSubsequentMeeting(payload).subscribe({
      next: (response) => {
        this.notifier.loading.next(false);
        const id = meeting.fID ?? meeting.Id;
        const subsequentMeeting = (meeting.SubsequentMeetingDates ?? []).find(
          (d) => d.Id === id
        );
        const update = {
          ...response,
          fID: id,
          StartDate,
          EndDate,
          SubsequentMeetingDates: subsequentMeeting
            ? [
                {
                  ...subsequentMeeting,
                  SubsequentMeetingDateTime: StartDate,
                },
              ]
            : [],
        };
        event.meta = update;
        this.store.dispatch(
          updateMeeting({
            update: {
              id,
              changes: update,
            },
          })
        );
      },
      error: (err) => {
        this.notifier.loading.next(false);
        this.toastr.error(httpErrorMessage(err), 'Oops');
      },
    });
  }

  updateInternalMeeting({
    StartDate,
    EndDate,
    meeting,
    event,
    members,
  }: {
    StartDate: string;
    EndDate: string;
    meeting: IMeeting;
    event: CalendarEvent;
    members: TeamMemberModel[];
  }) {
    let payload = {
      Id: event.meta.Id,
      Name: event.meta.Name,
      StartDate,
      EndTime: EndDate,
      EndDate,
      UserId: this.userId,
      InvitedUsers: members.map((a: any) => a.Id || a.id) || [],
      Location: event.meta.Location,
      MeetLength: event.meta.MeetLength,
      MeetingId: event.meta.MeetingId,
      NotifyMeVia: event.meta.NotifyMe,
      MakeSchdulePrivate: event.meta.MakeSchdulePrivate,
      MeetingDuration: event.meta.MeetingDuration,
      ScheduleType: event.meta.ScheduleType,
      Frequency: event.meta.Frequency,
      NotifyMeInMinutes: event.meta.NotifyMembersIn,
      MeetingOwner: event.meta.MeetingOwner.Id,
      MeetingOwnerType: this.userId == event.meta.MeetingOwner.Id ? 1 : 0,
      ExternalTeamMemberEmails: event.meta.ExternalMembers || [],
    };

    this.meetingService.updateMeeting(payload).subscribe({
      next: (res) => {
        const { Members } = event.meta as IMeeting;
        event.meta = { ...res, Members };
        this.calendarService.newmeetingsubject.next(true);
        this.toastr.success('Calender updated.');
        this.store.dispatch(
          updateMeeting({
            update: { changes: { ...res, fID: res.Id, Members }, id: res.Id },
          })
        );
      },
      error: (err: HttpErrorResponse) => {
        this.toastr.error(httpErrorMessage(err), 'Oops!');
      },
    });
  }
}
