import {
  AfterViewInit,
  Component,
  ContentChild,
  ElementRef,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { DateRange, MatDatepicker } from '@angular/material/datepicker';
import { environment } from 'src/environments/environments';
import {
  JpCalendarEvent,
  JpHourSegments,
} from '../../../../models/calendar/calendar-view.model';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import * as moment from 'moment';
import { getRandomColor } from '../../../../helpers/functions.helpers';
import { CalendarViewCustomCellTemplateDirective } from 'src/app/suite/features/product-packages/features/job-calendar/components/calendar-view/calendar-view.component';
import { Store } from '@ngrx/store';
import {
  Observable,
  Subject,
  catchError,
  combineLatest,
  exhaustMap,
  forkJoin,
  map,
  of,
  switchMap,
  takeUntil,
} from 'rxjs';
import * as AuthActions from '@store/auth.store';
import { MeetingService } from '../../../../services/meeting.service';
import { TodoService } from '../../../../services/todo.service';
import { NotifierService } from '../../../../services/notifier.service';
import { CalendarDateService } from '../../../../services/calendar-date.service';
import { addMinutes } from 'date-fns';
import { UiStateService } from '../../../../services/ui-state.service';
import { MeetingModalComponent } from 'src/app/suite/features/product-packages/features/jobble-calendar/modals/meeting-modal/meeting-modal.component';
import { normalizeDuration, normalizeTime } from '../../../calendar/utils';
import {
  CalendarEvent,
  CalendarEventTimesChangedEvent,
} from 'angular-calendar';
import { v4 as uuid } from 'uuid';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { TodoModel } from '../../../../models/project/todo.model';
import * as TodoStore from '@store/todo.store';
import {
  BookedExternalMeeting,
  IMeeting,
  ITeamMember,
  UpdateOrRescheduleSubsequentMeetingRequest,
} from '../../../../models/project/meeting.model';
import * as MeetingStore from '@store/meeting.store';
import { selectAllTeamMemberCalendarSubscriptions } from '@store/team-member-calendar-subscription.store';
import { TeamMemberCalendarSubscription } from '../../../../models/calendar';
import { UserModel } from '../../../../models/user/user.model';
import { updateMeeting } from '@store/meeting.store';
import { httpErrorMessage } from '../../../../helpers/http.helper';
import { ISO_DATETIME_FORMAT } from '../../../../constants/calendar';
const ISO_FORMAT = 'YYYY-MM-DDT00:00:00';

@Component({
  selector: 'app-calendar-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  @Output() onClose = new EventEmitter<void>();
  @ViewChild('datePicker') datePicker!: MatDatepicker<Date>;
  @ViewChild('panelBody', { static: true })
  panelBody!: ElementRef<HTMLDivElement>;
  @ContentChild(CalendarViewCustomCellTemplateDirective)
  customCellTemplateContent!: CalendarViewCustomCellTemplateDirective;

  iconBaseUrl = environment.assetsIconsBaseUrl;
  _selectedDate = new Date();
  dateOptions = [
    { key: 'Today', value: 'Today' },
    { key: 'Custom', value: 'Custom' },
  ];
  hourSegment: JpHourSegments = 2;
  hourSegmentHeight = 15;
  events: JpCalendarEvent[] = [];
  // calender$ = new Subject<any[]>();
  isLoading = false;
  selectedOption = this.dateOptions[0];
  unsubscriber$ = new Subject<void>();
  userId?: string;
  minutesFromTop: any[] = [];
  startDate: any;
  endDate: any;
  viewDate: Date = new Date();
  eventSnapSize: number = 0.5;
  refresh = new Subject<void>();
  today = moment();
  public dateRange: DateRange<Date> = new DateRange(
    this.today.startOf('days').toDate(),
    this.today.endOf('days').toDate()
  );
  public refresh$ = new Subject<void>();
  public load$ = new Subject<void>();
  public meetings$: Observable<(IMeeting | BookedExternalMeeting)[]>;
  // this.store.select(AuthActions.selectCurrentUser).pipe(
  //   switchMap((user) => {
  //     debugger;
  //     return this.store.select(MeetingStore.selectMeetings(this.dateRange));
  //   })
  // );
  public todos$: Observable<TodoModel[]>;

  // this.store.select(AuthActions.selectCurrentUser).pipe(
  //   switchMap((user) => {
  //     return this.store.select(TodoStore.selectAllTodos);
  //   })
  // );
  public teamMemberSubscriptions: TeamMemberCalendarSubscription[] = [];
  public isFirstTimeLoad = true;
  public calendar$: Observable<
    [(IMeeting | BookedExternalMeeting)[], TodoModel[]]
  >;
  public currentUser?: UserModel | null;

  constructor(
    private meetingService: MeetingService,
    private dialog: MatDialog,
    private notifier: NotifierService,
    private store: Store,
    private todoService: TodoService,
    private calendarService: CalendarDateService,
    private uiService: UiStateService,
    private toastr: ToastrService,
    private elementRef: ElementRef
  ) {
    this.meetings$ = this.store.select(MeetingStore.selectAllMeetings);
    this.todos$ = this.store.select(TodoStore.selectAllTodos);
    this.calendar$ = combineLatest([this.meetings$, this.todos$]);
  }

  ngOnInit(): void {
    this.store
      .select(AuthActions.selectCurrentUserId)
      .pipe(takeUntil(this.unsubscriber$))
      .subscribe((id) => (this.userId = id));

    this.store
      .select(AuthActions.selectCurrentUser)
      .pipe(takeUntil(this.unsubscriber$))
      .subscribe((user) => (this.currentUser = user));

    this.store
      .select(selectAllTeamMemberCalendarSubscriptions)
      .subscribe((subscriptions) => {
        const count = this.teamMemberSubscriptions.length;
        this.teamMemberSubscriptions = subscriptions;
        if (!this.isFirstTimeLoad) {
          if (count !== subscriptions.length) {
            this.store.dispatch(MeetingStore.clearMeeting());
          }
          this.refresh$.next();
        }
      });

    this.refresh$.pipe(takeUntil(this.unsubscriber$)).subscribe(() => {
      this.store
        .select(AuthActions.selectCurrentUserCompany)
        .pipe(takeUntil(this.unsubscriber$))
        .subscribe((comp: any) => {
          this.userId = comp?.user.Id;
          const selectedIds: string[] = this.teamMemberSubscriptions.map(
            (d) => d.Id
          );

          // const dailyDate = moment(this.dailyDate).startOf('day');
          const startDate = moment(this.dateRange.start).format(
            ISO_DATETIME_FORMAT
          );
          const endDate = moment(this.dateRange.end).format(
            ISO_DATETIME_FORMAT
          );
          this.store.dispatch(
            MeetingStore.fetchAllMeetings({
              userId: this.userId ?? '',
              userIds: selectedIds,
              payload: {
                endDate,
                startDate,
              },
            })
          );
          this.store.dispatch(
            MeetingStore.fetchBookedExternalMeetings({ userId: comp.user.Id })
          );
          this.store.dispatch(
            TodoStore.fetchTodosByUserId({
              userId: comp.user.Id,
              page: {
                pageNumber: 1,
                pageSize: 100,
                statusParam: '',
                app: 'Joble',
              },
            })
          );
          this.isFirstTimeLoad = false;
        });
    });

    this.calendar$
      .pipe(takeUntil(this.unsubscriber$))
      .subscribe(([meetings, todos]) => {
        this.events = [];
        for (const meeting of meetings) {
          let name = '';
          let members: (string | ITeamMember)[] = [];
          let meetingType = 'meeting';
          let meetingId = '';
          let duration = 0;
          let status: string = '';
          let isOwner = false;
          let isMember = true;

          if ('ExternalMeeting' in meeting) {
            name = meeting.ExternalMeeting.MeetingName || 'N/A';
            members = meeting.GuestEmails ? meeting.GuestEmails.split(',') : [];
            meetingType = 'external';
            meetingId = meeting.ExternalMeeting.MeetingId ?? '';
            duration = meeting.DurationInMinutes;
          } else {
            name = meeting.Name || 'N/A';
            members = meeting.Members ?? [];
            meetingId = meeting.MeetingId;
            duration = meeting.MeetLength;
            isOwner = meeting.CreatedBy === this.userId;
            isMember = !!(meeting.Members ?? []).find(
              (member) => member.Id === this.userId
            );
          }

          this.events.push({
            color: { primary: '#ffffff', secondary: '#ffffff' },
            id: `jc-${meetingId}`,
            start: new Date(meeting.StartDate ?? ''),
            end: new Date(meeting.EndDate ?? ''),
            title: name,
            type: 'meeting',
            draggable: isOwner || isMember,
            resizable: { afterEnd: true, beforeStart: true },
            isDisabled: false,
            isClickable: true,
            isCancelled: false,
            meta: { ...meeting },
          } as JpCalendarEvent);
        }

        for (const todo of todos) {
          const { hours, minutes } = normalizeDuration(todo.Duration);
          this.events.push({
            color: { primary: '#ffffff', secondary: '#ffffff' },
            id: `jc-${todo.Id}`,
            start: new Date(todo.StartDateAndTime ?? ''),
            end: moment(todo.StartDateAndTime)
              .add(hours, 'hours')
              .add(minutes, 'minutes')
              .toDate(),
            title: todo.TodoName,
            type: 'todo',
            draggable: true,
            resizable: { afterEnd: true, beforeStart: true },
            isDisabled: false,
            isClickable: true,
            isCancelled: false,
            meta: { ...todo },
          } as JpCalendarEvent);
        }

        this.refresh.next();
      });

    this.uiService.calendarActiveDate$
      .pipe(takeUntil(this.unsubscriber$))
      .subscribe((date) => {
        this.selectedDate = date;
        this.dateRange = new DateRange(
          moment(date).startOf('days').toDate(),
          moment(date).endOf('days').toDate()
        );
        this.refresh$.next();
        if (moment().diff(date, 'days') === 0) {
          this.selectedOption = this.dateOptions[0];
        } else {
          this.selectedOption = this.dateOptions[1];
        }
      });

    // this.refresh$.next();
  }

  ngAfterViewInit(): void {
    this.scrollToCurrentTime();
  }

  ngOnDestroy(): void {
    this.unsubscriber$.next();
    this.unsubscriber$.complete();
  }

  scrollToCurrentTime() {
    const selector = '.cal-hour:not(.cal-hour-odd)';
    const hour = new Date().getHours();
    console.log('[Hour]:', hour);
    setTimeout(() => {
      const elementHours =
        this.elementRef.nativeElement.querySelectorAll(selector);
      const element = elementHours[hour];

      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  set selectedDate(date: Date) {
    this._selectedDate = date;
    // this.getData();
    // debugger;
    this.dateRange = new DateRange(
      moment(date).startOf('days').toDate(),
      moment(date).endOf('days').toDate()
    );
    // this.refresh$.next();
  }

  get selectedDate() {
    return this._selectedDate;
  }

  close() {
    this.onClose.emit();
  }

  onSelect(option: { key: string; value: string }) {
    this.selectedOption = option;
    if (option.value === 'Custom') {
      this.datePicker.open();
    } else {
      this.selectedDate = new Date();
      // this.getData();
    }
  }

  onNewMeeting(event: { date: Date; sourceEvent: MouseEvent }) {
    console.log(event);
    if (event.date) {
      this.newMeeting({ ...event, startDate: event.date });
    }
  }

  minutesDifference(date1: Date, date2: Date): number {
    const diffInMs = Math.abs(date2.getTime() - date1.getTime());
    const diffInMinutes = Math.floor(diffInMs / 60000);
    return diffInMinutes;
  }

  newMeeting(event: any) {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.minWidth = '90vw';
    dialogConfig.maxWidth = '90vw';
    dialogConfig.panelClass = 'custom-popup-child';

    if (event.start) {
      const start = normalizeTime(event.start);
      const end = normalizeTime(event.end);

      dialogConfig.data = {
        title: event.title,
        startDate: start,
        duration: this.minutesDifference(start, end),
      };
    } else if (event.startDate) {
      const startDate = normalizeTime(event.startDate);
      dialogConfig.data = {
        title: '',
        startDate,
        duration: this.minutesDifference(
          startDate,
          moment(startDate).add(30, 'minutes').toDate()
        ),
      };
    } else {
      const startDate = normalizeTime(new Date());
      dialogConfig.data = {
        title: '',
        startDate,
        duration: this.minutesDifference(
          startDate,
          moment(startDate).add(30, 'minutes').toDate()
        ),
      };
    }

    this.dialog
      .open(MeetingModalComponent, dialogConfig)
      .afterClosed()
      .subscribe((el: any) => {
        if (el) {
          this.calendarService.newmeetingsubject.next(true);
        }
        const events = this.events;
        const existingEvents = events.filter((e) => e.id !== '');

        existingEvents.push(this.dragStartEvent);
        this.events = existingEvents;
      });
  }

  getRandColors(length: number) {
    return getRandomColor(length);
  }

  // getData() {
  //   if (this.isLoading || !this.userId) return;
  //   this.notifier.loading.next(true);
  //   const dailyDate = moment(this.selectedDate).format('YYYY-MM-DDT00:00:00');

  //   this.isLoading = true;
  //   forkJoin({
  //     meeting: this.meetingService
  //       .getMeetings(this.userId, {
  //         startDate: '',
  //         endDate: '',
  //         dailyDate,
  //       })
  //       .pipe(catchError((err) => of([]))),
  //     // trigger: this.meetingService.getTriggers(this.userId).pipe(
  //     //   map((response: any) => response.Data),
  //     //   catchError((err) => of([]))
  //     // ),
  //     external: this.meetingService
  //       .getBookedExternalMeetingByUserid(this.userId)
  //       .pipe(
  //         map((response) => {
  //           const data = response.Data || [];
  //           return data.map((meeting) => {
  //             const EndDate = moment(meeting.SelectedDateAndTime).add(
  //               meeting.DurationInMinutes,
  //               'minutes'
  //             );
  //             return { ...meeting, EndDate };
  //           });
  //         }),
  //         catchError((err) => of([]))
  //       ),
  //     todos: this.todoService
  //       .fetchTodosByUserId(this.userId, {
  //         startDate: dailyDate,
  //         pageNumber: 1,
  //         pageSize: 100,
  //       })
  //       .pipe(
  //         map((response) => response.Data.Items),
  //         catchError((err) => of([]))
  //       ),
  //   }).subscribe((data) => {
  //     this.notifier.loading.next(false);
  //     this.isLoading = false;
  //     this.refresh$
  //     // this.calender$.next([
  //     //   ...data.meeting.map((d) => {
  //     //     const daily = new Date(moment(this.selectedDate).format(ISO_FORMAT));
  //     //     const starttime = new Date(d.StartDate);
  //     //     const endtime = new Date(d.EndDate ?? d.EndTime);
  //     //     const startHours = starttime.getHours();
  //     //     const startMins = starttime.getMinutes();
  //     //     const endHours = endtime.getHours();
  //     //     const endMins = endtime.getMinutes();
  //     //     const start = moment(daily)
  //     //       .add(startHours, 'hours')
  //     //       .add(startMins, 'minutes')
  //     //       .toDate();
  //     //     const end = moment(daily)
  //     //       .add(endHours, 'hours')
  //     //       .add(endMins, 'minutes')
  //     //       .toDate();
  //     //     return {
  //     //       ...d,
  //     //       draggable: true,
  //     //       type: 'meeting',
  //     //       EndDate: end,
  //     //       EndTime: end,
  //     //       StartDate: start,
  //     //     };
  //     //   }),
  //     //   ...data.external.map((d: any) => ({ ...d, type: 'meeting' })),
  //     //   // ...data.trigger,
  //     //   ...data.todos.map((d: any) => ({
  //     //     ...d,
  //     //     draggable: true,
  //     //     type: 'todo',
  //     //   })),
  //     // ]);
  //   });
  // }

  dragStartEvent!: JpCalendarEvent | any;
  @Output() dragStartEventEmitter = new EventEmitter<JpCalendarEvent>();

  isDragging: boolean = false;
  @Output() isDraggingEmitter = new EventEmitter<boolean>(this.isDragging);
  @Output() completeDraggingEmitter = new EventEmitter<JpCalendarEvent>();

  startDrag(event: MouseEvent): void {
    this.minutesFromTop = [];
    const cell = this.getCellFromEvent(event);

    if (cell) {
      this.startDate = new Date(cell.getAttribute('data-date') || Date.now());
    }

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
      meta: {
        type: 'new',
      },
    };
    this.isDragging = true;
    this.events.push(this.dragStartEvent);
  }

  onMouseMove(event: MouseEvent): void {
    if (this.isDragging && this.dragStartEvent) {
      const end = this.getDateFromMouseEvent(event);
      this.dragStartEvent.end = end;
      const events = this.events;
      const existingEvents = events.filter((e) => e?.id);
      existingEvents.push(this.dragStartEvent);
      this.events = existingEvents;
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
    const events = this.events;
    this.events = events.filter((e) => e?.id);

    this.dragStartEvent = null;
    this.isDragging = false;
    this.minutesFromTop = [];
  }

  getDateFromMouseEvent(event: MouseEvent): Date {
    // Convert mouse event coordinates to date-time in the calendar
    const calendarEl = event.currentTarget as HTMLElement;

    const calendarRect = calendarEl.getBoundingClientRect();
    const hourHeight = this.hourSegmentHeight; // Adjust according to your calendar's hour segment height
    let minutesFromTop = event.clientY - calendarRect.top;

    this.minutesFromTop.push(minutesFromTop);

    const hours = Math.floor(minutesFromTop / hourHeight);
    const minutes = Math.floor(
      (minutesFromTop % hourHeight) / (hourHeight / 60)
    );
    const date = new Date(this.viewDate);
    date.setHours(hours, minutes, 0, 0);
    return date;
  }

  private getCellFromEvent(event: MouseEvent): HTMLElement | null {
    return (event.target as HTMLElement).closest('.cal-hour-segment');
  }

  eventTimesChanged(meta: CalendarEventTimesChangedEvent): void {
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

  public dragThresholdValidator = (data: any): boolean => {
    const { x, y } = data;
    const min_drag_threshold = 5;
    console.log(data);
    console.log(
      `X: ${x}`,
      `Y: ${y}`,
      `Panel: ${this.panelBody.nativeElement.clientHeight}`
    );
    return Math.abs(y) > min_drag_threshold;
  };

  // updateMeeting({ event, newStart }: CalendarEventTimesChangedEvent) {
  //   const newEnd = moment(newStart)
  //     .add((event.meta as IMeeting).MeetLength, 'minutes')
  //     .toDate();
  //   let payload = {
  //     Id: event.meta.Id,
  //     Name: event.meta.Name,
  //     StartDate: new Date(newStart + 'Z').toISOString(),
  //     EndTime: new Date(newEnd + 'Z').toISOString(),
  //     EndDate: new Date(newEnd + 'Z').toISOString(),
  //     UserId: this.userId,
  //     InvitedUsers: event.meta.Members.map((a: any) => a.Id || a.id) || [],
  //     Location: event.meta.Location,
  //     MeetLength: event.meta.MeetLength,
  //     MeetingId: event.meta.MeetingId,
  //     NotifyMeVia: event.meta.NotifyMe,
  //     MakeSchdulePrivate: event.meta.MakeSchdulePrivate,
  //     MeetingDuration: event.meta.MeetingDuration,
  //     ScheduleType: event.meta.ScheduleType,
  //     Frequency: event.meta.Frequency,
  //     NotifyMeInMinutes: event.meta.NotifyMembersIn,
  //     MeetingOwner: event.meta.MeetingOwner.Id,
  //     MeetingOwnerType: this.userId == event.meta.MeetingOwner.Id ? 1 : 0,
  //     ExternalTeamMemberEmails: event.meta.ExternalMembers || [],
  //   };

  //   const prevStart = event.start;
  //   const prevEnd = event.end;
  //   this.notifier.loading.next(true);
  //   this.meetingService.updateMeeting(payload).subscribe({
  //     next: (res: any) => {
  //       this.notifier.loading.next(false);
  //       this.calendarService.newmeetingsubject.next(true);
  //       this.toastr.success('Calender updated.');
  //     },
  //     error: (err: HttpErrorResponse) => {
  //       this.notifier.loading.next(false);
  //       event.start = prevStart;
  //       event.end = prevEnd;
  //       const errorMessage =
  //         err?.error?.ResponseMessage ||
  //         'An error occurred. Kindly try again later';
  //       this.toastr.error(errorMessage, 'Oops!');
  //       this.refresh.next();
  //     },
  //   });

  //   event.start = newStart;
  //   event.end = newEnd;
  //   this.refresh.next();
  // }

  updateTodo({ event, newStart, newEnd }: CalendarEventTimesChangedEvent) {
    newStart = normalizeTime(newStart);
    const todo: TodoModel & { EndTime: Date } = event.meta;
    const { hours, minutes } = normalizeDuration(todo.Duration);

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
    formData.append('UserId', this.userId ?? '');
    formData.append('TimeEstimate', todo.Duration);
    formData.append('EndTime', endDate);
    formData.append('EndDate', endDate);
    formData.append('DueDate', endDate);

    todo.StartDateAndTime = newStart;
    event.start = newStart;
    event.end = new Date(endDate);
    this.refresh.next();
    this.store.dispatch(
      TodoStore.updateTodo({
        update: formData,
        id: todo.Id,
        isAlertEnabled: true,
      })
    );
  }

  draggedEvent(event: MouseEvent) {
    const calendar = this.panelBody.nativeElement;
    const rect = calendar.getBoundingClientRect();

    let minutesFromTop = event.clientY - rect.top;

    const hours = Math.floor(minutesFromTop / this.hourSegmentHeight);
    const minutes = Math.floor(
      (minutesFromTop % this.hourSegment) / (this.hourSegmentHeight / 60)
    );
    const date = new Date(this.viewDate);
    date.setHours(hours, minutes, 0, 0);
    console.log(date);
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
    this.refresh.next();
    if (isOwner) {
      const isSubsequentMeeting = !!(meeting.SubsequentMeetingDates || [])[0];

      if (isSubsequentMeeting) {
        return this.updateSubsequentMeeting({
          meeting,
          StartDate,
          EndDate,
          event,
        });
      }
      let payload = {
        Id: event.meta.Id,
        Name: event.meta.Name,
        StartDate,
        EndTime: EndDate,
        EndDate,
        UserId: this.userId,
        InvitedUsers: event.meta.Members.map((a: any) => a.Id || a.id) || [],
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

      // return
      this.meetingService.updateMeeting(payload).subscribe({
        next: (res) => {
          event.meta = res;
          this.calendarService.newmeetingsubject.next(true);
          this.toastr.success('Calender updated.');
          this.store.dispatch(
            updateMeeting({
              update: { changes: { ...res, fID: res.Id }, id: res.Id },
            })
          );
        },
        error: (err: HttpErrorResponse) => {
          this.toastr.error(httpErrorMessage(err), 'Oops!');
        },
      });
    } else {
      this.proposeNewMeetingDateAndTime({ meeting, StartDate, EndDate, event });
    }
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

    this.refresh.next();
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
      UserId: this.userId ?? '',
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

  onDateChange() {
    this.refresh$.next();
  }
}
