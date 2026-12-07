import {
  Component,
  EventEmitter,
  Inject,
  Input,
  LOCALE_ID,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { Store } from '@ngrx/store';
import {
  JpCalendarEvent,
  JpCalendarView,
} from 'src/app/suite/features/shared/models/calendar/calendar-view.model';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import * as AuthActions from '@store/auth.store';
import * as TodoActions from '@store/todo.store';
import {
  BehaviorSubject,
  Observable,
  Subject,
  Subscription,
  catchError,
  combineLatest,
  exhaustMap,
  map,
  of,
  take,
  takeUntil,
} from 'rxjs';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import * as moment from 'moment';
import { environment } from 'src/environments/environments';
import { MatMenuTrigger } from '@angular/material/menu';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  BookedExternalMeeting,
  IMeeting,
  ITeamMember,
  responseParams,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { getRandomColor } from 'src/app/suite/features/shared/helpers/functions.helpers';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { parseISO } from 'date-fns';
import { ConfirmationModal } from 'src/app/suite/features/shared/modals/confirmation-modal/confirmation-modal.component';
import { MeetingDetailsComponent } from '../../modals/meeting-details/meeting-details.component';
import { CalendarDateService } from 'src/app/suite/features/shared/services/calendar-date.service';
import { TeamSubscriptionService } from 'src/app/suite/features/shared/services/team-subscription.service';
import { MeetingModalComponent } from '../../modals/meeting-modal/meeting-modal.component';
import * as MeetingStore from '@store/meeting.store';
import { fetchUserTriggers, selectAllTriggers } from '@store/trigger.store';
import { TodoModel } from 'src/app/suite/features/shared/models/project/todo.model';
import { TriggerModel } from 'src/app/suite/features/shared/models/project/trigger.model';
import {
  CalendarFilterOptions,
  TeamMemberCalendarSubscription,
} from 'src/app/suite/features/shared/models/calendar';
import { DateRange } from '@angular/material/datepicker';
import { selectAllTeamMemberCalendarSubscriptions } from '@store/team-member-calendar-subscription.store';
import { ColorUtil } from 'src/app/utils/color.util';
import { normalizeDuration } from 'src/app/suite/features/shared/components/calendar/utils';
import { Job } from 'src/app/suite/features/shared/models/job/Job';

const ISO_FORMAT = 'YYYY-MM-DDTHH:mm:ss';

@Component({
  selector: 'app-jobble-calendar-page',
  templateUrl: './jobble-calendar-page.component.html',
  styleUrls: ['./jobble-calendar-page.component.scss'],
})
export class JobbleCalendarPageComponent implements OnInit, OnChanges {
  private unsubscribe$: Subject<void> = new Subject();
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  private readonly editMeetingRoute = '/suite/pkg/calendar/edit-meeting';

  private calendarSubjectnew = new BehaviorSubject<any[]>([]);

  allCalender$: Observable<any> = this.calendarSubjectnew.asObservable();

  @ViewChild(MatMenuTrigger) trig!: MatMenuTrigger;
  @Input() display: any;
  @Input() calendarStartDate!: Date;
  @Output() dateChanged = new EventEmitter<Date>();

  private meetingSubject = new BehaviorSubject<any[]>([]);
  public meeting$ = this.meetingSubject.asObservable();
  public teamMemberSubscriptions: TeamMemberCalendarSubscription[] = [];
  public dailyDate = moment().startOf('day').toDate();
  public dateRange!: DateRange<Date>;
  public refresh$ = new Subject<void>();
  public load$ = new Subject<void>();
  public meetings$ = this.store.select(AuthActions.selectCurrentUser).pipe(
    exhaustMap((user) => {
      // this.userId = user?.Id || '';
      // const selectedIds: string[] = [
      //   ...(this.selectedTeamMembersId || []),
      //   this.userId,
      // ];
      // console.log(this.dateRange);
      return this.store.select(MeetingStore.selectMeetings(this.dateRange));
    })
  );
  public todos$ = this.store.select(AuthActions.selectCurrentUser).pipe(
    exhaustMap((user) => {
      return this.store.select(TodoActions.selectAllTodos);
    })
  );
  public triggers$ = this.store.select(AuthActions.selectCurrentUser).pipe(
    exhaustMap((user) => {
      return this.store.select(selectAllTriggers);
    })
  );
  public calendarEvents$: Observable<
    [TodoModel[], TriggerModel[], (IMeeting | BookedExternalMeeting)[]]
  >;

  todoCalendar: any = [];
  meetingCalender: any = [];
  triggerCalender: any = [];
  selectedEvent: any;
  color: any = {
    primary: '#d8edff',
    secondary: '',
  };
  public originalMeeting: any[] = [];
  public originalTodo: any[] = [];
  public originalTrigger: any[] = [];
  public filters: any = ['todo', 'meeting', 'trigger', 'external'];
  public userId: string = '';
  public hourSegmentHeight: number = 50;
  public goDate!: Date;
  public copied!: boolean;
  public isDragging!: boolean;
  public going: string = '';
  public remind: boolean = true;
  public user: any;
  public selectedMeeting!: IMeeting;
  public newEvent!: any;
  public isFirstTimeload = true;
  public view: JpCalendarView = JpCalendarView.Day;
  public job: Job;

  constructor(
    @Inject(LOCALE_ID) public locale: string,
    private toastr: ToastrService,
    private todoService: TodoService,
    private router: Router,
    private dialog: MatDialog,
    private calService: CalendarDateService,
    private calenderService: MeetingService,
    private store: Store,
    private teamService: TeamSubscriptionService
  ) {
    this.setDateRange(new Date());
    this.store
      .select(AuthActions.selectCurrentUserId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((el: any) => (this.userId = el));
    this.store
      .select(AuthActions.selectCurrentUserProfile)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((el: any) => (this.user = el));

    this.calendarEvents$ = combineLatest([
      this.todos$,
      this.triggers$,
      this.meetings$,
    ]);

    this.job = new Job({
      task: async () => {
        const userId = this.userId;
        const selectedIds: string[] = this.teamMemberSubscriptions.map(
          (d) => d.Id
        );

        const date = moment(this.dateRange.start);
        let startDate: string;
        let endDate: string;

        switch (this.view) {
          case JpCalendarView.Week:
            startDate = date.startOf('weeks').format(ISO_FORMAT);
            endDate = date.endOf('weeks').format(ISO_FORMAT);
            break;
          case JpCalendarView.Month:
            startDate = date.startOf('months').format(ISO_FORMAT);
            endDate = date.endOf('months').format(ISO_FORMAT);
            break;
          default:
            startDate = date.startOf('days').format(ISO_FORMAT);
            endDate = date.endOf('days').format(ISO_FORMAT);
        }

        this.store.dispatch(
          MeetingStore.fetchAllMeetings({
            userId,
            userIds: selectedIds,
            payload: {
              endDate,
              startDate,
            },
          })
        );
        this.store.dispatch(
          MeetingStore.fetchBookedExternalMeetings({ userId })
        );
      },
      interval: 60000,
    });
  }

  public ngOnInit(): void {
    if (this.calendarStartDate) {
      // debugger;
      this.setDateRange(this.calendarStartDate);
      this.goDate = this.calendarStartDate;
    }
    // this.teamService.selectedTeamMembers$
    //   .pipe(takeUntil(this.unsubscribe$))
    //   .subscribe((members: { userId: string }[]) => {
    //     if (!this.isFirstTimeload) {
    //       if (this.selectedTeamMembersId.length !== members.length) {
    //         this.store.dispatch(MeetingStore.clearMeeting());
    //       }
    //       this.selectedTeamMembersId = members.map((member) => member.userId);
    //       this.refresh();
    //     }
    //   });

    this.store
      .select(selectAllTeamMemberCalendarSubscriptions)
      .subscribe((subscriptions) => {
        const count = this.teamMemberSubscriptions.length;
        this.teamMemberSubscriptions = subscriptions;
        if (!this.isFirstTimeload) {
          if (count !== subscriptions.length) {
            this.store.dispatch(MeetingStore.clearMeeting());
          }
          this.refresh();
        }
      });

    this.refresh$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.store
        .select(AuthActions.selectCurrentUserCompany)
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe((comp: any) => {
          this.userId = comp?.user.Id;
          const selectedIds: string[] = this.teamMemberSubscriptions.map(
            (d) => d.Id
          );

          // const dailyDate = moment(this.dailyDate).startOf('day');
          const startDate = moment(this.dateRange.start).format(ISO_FORMAT);
          const endDate = moment(this.dateRange.end).format(ISO_FORMAT);
          this.store.dispatch(
            MeetingStore.fetchAllMeetings({
              userId: this.userId,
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
          this.store.dispatch(fetchUserTriggers({ userId: comp.user.Id }));
          this.store.dispatch(
            TodoActions.fetchTodosByUserId({
              userId: comp.user.Id,
              page: {
                pageNumber: 1,
                pageSize: 100,
                statusParam: '',
                app: 'Joble',
                startDate,
                endDate,
              },
            })
          );
          this.isFirstTimeload = false;
        });
    });

    let calendarEventSub: Subscription;
    this.load$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      if (calendarEventSub) calendarEventSub.unsubscribe();

      calendarEventSub = this.calendarEvents$
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe(([todos, triggers, meetings]) => {
          const personalMeetings = meetings.filter(
            (d) => 'ExternalMeeting' in d === false
          ) as IMeeting[];
          const externalMeetings = meetings.filter(
            (d) => 'ExternalMeeting' in d
          );
          this.originalMeeting = [];
          this.originalTrigger = [];
          this.originalTodo = [];

          if (this.filters.includes(CalendarFilterOptions.Meeting)) {
            this.originalMeeting.push(...personalMeetings);
          }

          if (this.filters.includes(CalendarFilterOptions.External)) {
            this.originalMeeting.push(...externalMeetings);
          }

          if (this.filters.includes(CalendarFilterOptions.Todo)) {
            this.originalTodo = todos;
          }

          if (this.filters.includes(CalendarFilterOptions.Trigger)) {
            this.originalTrigger = triggers;
          }

          if (
            !this.filters.includes(CalendarFilterOptions.Meeting) &&
            !this.filters.includes(CalendarFilterOptions.Todo) &&
            !this.filters.includes(CalendarFilterOptions.Trigger) &&
            !this.filters.includes(CalendarFilterOptions.External)
          ) {
            this.originalMeeting = meetings;
            this.originalTodo = todos;
            this.originalTrigger = triggers;
          }

          this.setMeetingCalender(this.originalMeeting);
          this.setTodoCalender(this.originalTodo);
          this.setTriggerCalender(this.originalTrigger);
          this.calService.newmeetingsubject.next(false);
        });
    });

    // this.load$.next();
    // this.refresh$.next();
  }

  public ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
    this.job.stop();
  }

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['display'].currentValue !== changes['display'].previousValue) {
      let dis = changes['display'].currentValue;
      if (dis.val) {
        this.filters.push(dis.ty);
      } else {
        this.filters.splice(this.filters.indexOf(dis.ty), 1);
      }
      if (!this.isFirstTimeload) this.refresh();
    }
  }

  public setDateRange(date: Date) {
    const mDate = moment(date);
    const startDate = mDate.startOf('day').toDate();
    const endDate = mDate.endOf('day').toDate();
    this.dateRange = new DateRange(startDate, endDate);
  }

  public updateMeeting(IDs: string) {
    this.calenderService
      .getMeetings(IDs)
      .pipe(
        takeUntil(this.unsubscribe$),
        catchError((err) => of([])),
        map((meetings) => {
          this.meetingSubject.next(meetings);
        })
      )
      .subscribe();
  }

  public refresh(): void {
    this.load$.next();
    this.refresh$.next();
  }

  async setMeetingCalender(meeting: (IMeeting | BookedExternalMeeting)[]) {
    this.meetingCalender = meeting.map((meta) => {
      let name = '';
      let members: (string | ITeamMember)[] = [];
      let meetingType = 'meeting';
      let meetingId = '';
      let duration = 0;
      let status: string = '';

      if ('ExternalMeeting' in meta) {
        name = meta.ExternalMeeting.MeetingName || 'N/A';
        members = meta.GuestEmails ? meta.GuestEmails.split(',') : [];
        meetingType = 'external';
        meetingId = meta.ExternalMeeting.MeetingId ?? '';
        duration = meta.DurationInMinutes;
      } else {
        name = meta.Name || 'N/A';
        members = meta.Members ?? [];
        meetingId = meta.MeetingId;
        duration = meta.MeetLength;
      }

      const daysLeft = this.calculateDayBeforeDue(new Date(meta.EndDate!));
      const projectName = (meta as any)?.projectMgmt_Project?.Name;
      const endDate = new Date(meta.EndDate!);
      const colorArray = this.getRandColors(members.length);
      let Color: string | undefined;
      let LightColor: string | undefined;

      if ('Profile' in meta && meta.Profile) {
        Color = this.teamMemberSubscriptions.find(
          (d) => d.Id === meta.Profile
        )?.Color;
        LightColor = Color ? ColorUtil.lightenHexColor(Color, 50) : undefined;
      }
      return {
        id: meta.Id,
        start: new Date(meta.StartDate!),
        end: endDate,
        title: name,
        isClickable: true,
        color: this.color,
        colorArrays: colorArray,
        type: meetingType,
        isDisabled: false,
        draggable: true,
        resizable: {
          beforeStart: true,
          afterEnd: true,
        },
        meta: {
          ...meta,
          daysLeftText: this.getDayLeftText(daysLeft),
          Status: daysLeft < 0 ? 'Overdue' : status,
          daysLeft: daysLeft < 0 ? daysLeft * -1 : daysLeft,
          DueDate: meta.EndDate,
          projectName,
          subtitle: `${meetingId} - ${duration}`,
          Color,
          LightColor,
        },
      } as JpCalendarEvent;
    });

    this.calendarSubjectnew.next([
      ...this.meetingCalender,
      ...this.todoCalendar,
      ...this.triggerCalender,
      // ...this.externalCalender,
    ]);
  }

  lightenHexColor(hex: string, percent: number) {
    if (!hex) return;
    // if(!hex) hex = '#55B2FE';
    // Convert hex to RGB
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);

    // Calculate the new RGB values by adding a percentage of the difference between the color and 255 (white)
    const newR = Math.min(255, Math.floor(r + ((255 - r) * percent) / 100));
    const newG = Math.min(255, Math.floor(g + ((255 - g) * percent) / 100));
    const newB = Math.min(255, Math.floor(b + ((255 - b) * percent) / 100));

    // Convert RGB back to hex
    const toHex = (value: any) => value.toString(16).padStart(2, '0');
    return `#${toHex(newR)}${toHex(newG)}${toHex(newB)}`;
  }

  getCustomMeetings(meta: any) {
    const meetings = [];
    const repeatDays = this.parseRepeatOn(meta?.CustomFrequency?.RepeatOn);
    let currentDate = new Date(meta?.StartDate);
    let startHour = new Date(meta?.StartDate).getHours();
    let startMinute = new Date(meta?.StartDate).getMinutes();

    if (meta?.CustomFrequency?.EndsAfter) {
      // Iterate until the endsOn date
      while (meetings.length <= meta?.CustomFrequency?.EndsAfter) {
        // Check if the current day is in the repeatDays array
        if (
          repeatDays?.includes(
            currentDate.toLocaleDateString('en-US', { weekday: 'long' })
          )
        ) {
          let newMeta = { ...meta };
          (newMeta.StartDate = currentDate.toISOString()),
            (newMeta.EndTime = new Date(
              currentDate.getTime() + newMeta?.MeetLength * 60 * 1000
            ).toISOString());
          newMeta.EndDate = new Date(
            currentDate.getTime() + newMeta?.MeetLength * 60 * 1000
          ).toISOString();
          if (new Date(newMeta.EndTime).getTime() > new Date().getTime()) {
            meetings.push(newMeta);
          }
        }
        // Move to the next day
        currentDate.setDate(currentDate.getDate() + 1);
        // Set the time to the start time of the day
        currentDate.setHours(startHour);
        currentDate.setMinutes(startMinute);
        currentDate.setSeconds(0);
      }
      return meetings;
    }
    // Iterate until the endsOn date
    while (currentDate <= new Date(meta?.CustomFrequency?.EndsOn)) {
      // Check if the current day is in the repeatDays array
      if (
        repeatDays?.includes(
          currentDate.toLocaleDateString('en-US', { weekday: 'long' })
        )
      ) {
        let newMeta = { ...meta };
        (newMeta.StartDate = currentDate.toISOString()),
          (newMeta.EndTime = new Date(
            currentDate.getTime() + newMeta?.MeetLength * 60 * 1000
          ).toISOString());
        newMeta.EndDate = new Date(
          currentDate.getTime() + newMeta?.MeetLength * 60 * 1000
        ).toISOString();
        if (new Date(newMeta.EndTime).getTime() > new Date().getTime()) {
          meetings.push(newMeta);
        }
      }
      // Move to the next day
      currentDate.setDate(currentDate.getDate() + 1);
      // Set the time to the start time of the day
      currentDate.setHours(startHour);
      currentDate.setMinutes(startMinute);
      currentDate.setSeconds(0);
    }
    return meetings;
  }

  getDailyMeetings(meta: any, numberOfDays: number) {
    const meetings = [];
    let currentDate = new Date(meta.StartDate);
    let startHour = new Date(meta?.StartDate).getHours();
    let startMinute = new Date(meta?.StartDate).getMinutes();

    while (meetings.length < numberOfDays) {
      // Check if the current day is not a weekend (Saturday or Sunday) if frequency is "daily"
      if (currentDate.getDay() !== 0 && currentDate.getDay() !== 6) {
        let newMeta = { ...meta };
        newMeta.StartDate = new Date(currentDate.getTime()).toISOString();
        newMeta.EndTime = new Date(
          currentDate.getTime() + newMeta.MeetLength * 60 * 1000
        ).toISOString();
        newMeta.EndDate = new Date(
          currentDate.getTime() + newMeta.MeetLength * 60 * 1000
        ).toISOString();

        if (new Date(newMeta.EndTime).getTime() > new Date().getTime()) {
          meetings.push(newMeta);
        }
      }
      // Move to the next day
      currentDate.setDate(currentDate.getDate() + 1);
      // Set the time to the start time of the day
      currentDate.setHours(startHour);
      currentDate.setMinutes(startMinute);
      currentDate.setSeconds(0);
    }

    return meetings;
  }

  // Function to parse the RepeatOn string into an array
  parseRepeatOn(repeatOn: any) {
    return repeatOn?.split(',').map((day: string) => day.trim());
  }

  setTriggerCalender(triggers: any[]) {
    let trig: any[] = [];
    triggers.map((meta: any) => {
      let tr = meta.TriggerSequences.map((seq: any) => {
        const daysLeft = this.calculateDayBeforeDue(seq.DateAndTime);
        return {
          id: meta.Id,
          start: parseISO(seq.DateAndTime),
          end: parseISO(seq.DateAndTime),
          title: meta.TriggerName || 'N/A',
          isClickable: true,
          color: this.color,
          type: 'trigger',
          isDisabled: false,
          draggable: false,
          resizable: {
            beforeStart: false,
            afterEnd: false,
          },
          meta: {
            ...meta,
            daysLeftText: this.getDayLeftText(daysLeft),
            Status: daysLeft < 0 ? 'Overdue' : '',
            daysLeft: daysLeft < 0 ? daysLeft * -1 : daysLeft,
            DueDate: parseISO(seq.DateAndTime),
          },
        } as JpCalendarEvent;
      });
      trig.push(tr[0]);
    });

    this.triggerCalender = [...trig];
    this.calendarSubjectnew.next([
      ...this.meetingCalender,
      ...this.todoCalendar,
      ...this.triggerCalender,
      // ...this.externalCalender,
    ]);
  }

  testing(context: any) {
    this.selectedEvent = context;

    if (this.selectedEvent?.type == 'meeting') {
      this.openMeetingDetails(context);
    }
    if (this.selectedEvent?.type == 'external') {
      this.openMeetingDetails(context);
    }
    if (this.selectedEvent?.type == 'todo') {
      this.todoService.updateTodoDetailCtrl(true);
      this.todoService.setTodoId(this.selectedEvent.id);
      this.todoService.updateTodoDetailList({
        selectedId: this.selectedEvent.id,
        list: [this.selectedEvent.meta],
        meta: this.selectedEvent,
      });
    }
  }

  addHours(date: Date, hours: number) {
    date.setHours(date.getHours() + hours);
    return date;
  }

  getDifferenceInDays(date1: any, date2: any) {
    const oneDayInMs = 24 * 60 * 60 * 1000; // Number of milliseconds in one day
    const diffInTime = Math.abs(
      new Date(date2).getTime() - new Date(date1).getTime()
    ); // Difference in milliseconds
    const diffInDays = Math.ceil(diffInTime / oneDayInMs); // Difference in days (rounded up)
    return diffInDays;
  }

  async setTodoCalender(todo: any) {
    const customTodo = todo.filter(
      (e: any) => this.getDifferenceInDays(e.StartDateAndTime, e.EndTime) > 1
    );

    for await (const meta of customTodo) {
      const customTodoGenerated = this.getCustomTodos(
        meta,
        this.getDifferenceInDays(meta.StartDateAndTime, meta.EndTime)
      );

      // Remove first custom meeting
      todo = todo.filter((e: any) => e.Id !== meta?.Id);

      // Add generated meetings to meeting list
      todo.push(...customTodoGenerated);
    }

    this.todoCalendar = todo.map((meta: any) => {
      const daysLeft = this.calculateDayBeforeDue(meta.EndDate);
      const projectName = (meta as any)?.projectMgmt_Project?.Name;
      const endDate =
        daysLeft > 1
          ? moment(meta.StartDateAndTime).endOf('hour').toDate()
          : new Date(meta.EndDate);

      const { hours, minutes } = normalizeDuration(meta.Duration);
      const date = moment(meta.StartDateAndTime);
      const start = date.toDate();
      const end = date.add(hours, 'hours').add(minutes, 'minutes').toDate();
      return {
        id: meta.Id,
        start, //: new Date(meta.StartDateAndTime),
        // end: new Date(meta.StartDateAndTime),
        end, //: new Date(meta.EndTime),
        title: meta.TodoSummary || 'N/A',
        isClickable: true,
        type: 'todo',
        color: this.color,
        isDisabled: true,
        draggable: true,
        resizable: {
          beforeStart: false,
          afterEnd: false,
        },
        meta: {
          ...meta,
          daysLeftText: this.getDayLeftText(daysLeft),
          Status: daysLeft < 0 ? 'Overdue' : meta.Status,
          daysLeft: daysLeft < 0 ? daysLeft * -1 : daysLeft,
          DueDate: meta.DueDate,
          projectName,
          subtitle: `${meta.TodoId} - ${meta.TodoName}`,
        },
      } as JpCalendarEvent;
    });

    this.calendarSubjectnew.next([
      ...this.meetingCalender,
      ...this.todoCalendar,
      ...this.triggerCalender,
      // ...this.externalCalender,
    ]);
  }

  getCustomTodos(meta: any, days: number) {
    const todos: any = [];
    let currentDate = new Date(meta.StartDateAndTime);
    let startHour = new Date(meta?.StartDateAndTime).getHours();
    let startMinute = new Date(meta?.StartDateAndTime).getMinutes();

    for (let i = 0; i < days; i++) {
      // Check if the current day is not a weekend (Saturday or Sunday) if frequency is "daily"
      if (currentDate.getDay() !== 0 && currentDate.getDay() !== 6) {
        let newMeta = { ...meta, draggable: true };
        newMeta.StartDateAndTime = new Date(
          currentDate.getTime()
        ).toISOString();
        newMeta.EndTime = moment(new Date(meta.StartDateAndTime))
          .add(30, 'm')
          .toDate();
        newMeta.EndDate = moment(new Date(meta.StartDateAndTime))
          .add(30, 'm')
          .toDate();
        todos.push(newMeta);
      }
      // Move to the next day
      currentDate.setDate(currentDate.getDate() + 1);
      // Set the time to the start time of the day
      currentDate.setHours(startHour);
      currentDate.setMinutes(startMinute);
      currentDate.setSeconds(0);
    }

    return todos;
  }

  // setExternalCalender(external: any) {
  //   this.notifier.updateLoading(false);
  //   this.externalCalender = external.Data.map((meta: BookedExternalMeeting) => {
  //     // console.log(meta);
  //     const daysLeft = moment(meta.BookedOn).diff(new Date(), 'days');
  //     const endDate = moment(meta.SelectedDateAndTime)
  //       .add(meta.DurationInMinutes, 'minutes')
  //       .toDate();
  //     const colorArray = this.getRandColors(
  //       meta.GuestEmails.split(',').length + 1
  //     );

  //     return {
  //       id: meta.Id,
  //       start: new Date(meta.SelectedDateAndTime),
  //       end: endDate,
  //       title: meta.ExternalMeeting.MeetingName || 'N/A',
  //       isClickable: true,
  //       type: 'external',
  //       color: this.color,
  //       colorArrays: colorArray,
  //       isDisabled: false,
  //       draggable: false,
  //       resizable: {
  //         beforeStart: false,
  //         afterEnd: false,
  //       },
  //       meta: {
  //         ...meta,
  //         daysLeftText: this.getDayLeftText(daysLeft),
  //         Status: daysLeft < 0 ? 'Overdue' : '',
  //         daysLeft: daysLeft < 0 ? daysLeft * -1 : daysLeft,
  //         DueDate: meta.BookedOn,
  //         subtitle: `${meta.ExternalMeeting.Description}`,
  //       },
  //     } as JpCalendarEvent;
  //   });
  //   this.calendarSubjectnew.next([
  //     ...this.meetingCalender,
  //     ...this.todoCalendar,
  //     ...this.triggerCalender,
  //     ...this.externalCalender,
  //   ]);
  // }

  private calculateDayBeforeDue(dueDate: Date) {
    return moment(dueDate).diff(moment());
  }

  private getDayLeftText(daysLeft: number) {
    if (daysLeft == 1) return '1 day left';
    else if (daysLeft == 0) return 'Today left';
    else if (daysLeft < 0) return 'Overdue';
    return `${daysLeft} days left`;
  }

  test(move: any) {}

  editMeeting(meeting: IMeeting) {
    this.router.navigate([this.editMeetingRoute, meeting.Id]);
  }

  deleteMeeting(meeting: IMeeting) {
    this.selectedMeeting = meeting;
    this.confirmationDialog(
      `Are you sure you want to delete this meeting (${meeting.Name})?`,
      'Delete Meeting'
    );
  }

  confirmationDialog(question: string, key: string): void {
    const dialogRef = this.dialog.open(ConfirmationModal, {
      data: { question: question, key: key },
    });
    dialogRef
      .afterOpened()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => {});
    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((result) => {
        if (result) {
          this.calenderService
            .deleteMeeting(this.selectedMeeting.Id, this.userId)
            .pipe(take(1))
            .subscribe({
              next: () => {
                // this.setEvents();
                this.trig.closeMenu();
                this.calService.newmeetingsubject.next(true);
                this.toastr.info('The Meeting is Deleted');
              },
              error: (err: HttpErrorResponse) => {
                const errorMessage =
                  err?.error?.ResponseMessage ||
                  'An error occurred. Kindly try again later';
                this.toastr.error(errorMessage, 'Oops!');
              },
            });
        }
      });
  }

  change(type: string) {}

  trigger() {
    this.trig.closeMenu();
  }

  meeting(meta: any) {
    let link = meta.MeetingLink.replace('/suite/pkg/join-meeting', '').replace(
      '?meeting-name=',
      '/'
    );
    window.open(link, '_blank');
  }

  meetingLink(linked: any) {
    let link = linked
      .replace('/suite/pkg/join-meeting', '')
      .replace('?meeting-name=', '/');
    window.open(link, '_blank');
  }

  link(link: string) {
    let l = link
      .replace('/suite/pkg/join-meeting', '')
      .replace('?meeting-name=', '/');
    return l;
  }

  copy(meta: any) {
    if (meta) {
      // this.snackBar.open('Copied Successful', 'Dismiss', {
      //   duration: 2000
      // })
      this.copied = true;
      setTimeout(() => {
        this.copied = false;
      }, 1000);
      this.toastr.info('Copied Successfully', 'Copied');
    }
  }

  getInitials(text: any) {
    const firstname = text.FirstName ?? '';
    const lastname = text.LastName ?? '';
    return `${firstname.slice(0, 1)}${lastname.slice(0, 1)}`;
  }

  getInitials2(text: string) {
    let t = text.split(' ');
    return `${t[0].slice(0, 1)}${t[1]?.slice(0, 1) || ''}`;
  }

  getRandColors(length: number) {
    return getRandomColor(length);
  }

  tester(event: any) {
    if (event.date) {
      this.newMeeting(event);
    }
  }

  newMeeting(event: any) {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.minWidth = '90vw';
    dialogConfig.maxWidth = '90vw';
    dialogConfig.panelClass = 'custom-popup-child';
    if (event.date) {
      dialogConfig.data = { startDate: event.date };
    }
    if (event.start) {
      dialogConfig.data = {
        title: event.title,
        startDate: event.start,
        endDate: event.end,
      };
    }

    this.dialog
      .open(MeetingModalComponent, dialogConfig)
      .afterClosed()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((el: any) => {
        if (el) {
          // this.setEvents();
        }
      });
  }

  openMeetingDetails(event: any) {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.width = '500px';
    // dialogConfig.maxWidth = '100%';
    // dialogConfig.backdropClass = 'back-drop'
    dialogConfig.panelClass = 'custom-popup-child';
    dialogConfig.data = {
      event: event,
      userID: this.userId,
      user: this.user,
    };
    this.dialog.open(MeetingDetailsComponent, dialogConfig);
  }

  gotoday(event: any) {
    this.calService.daysubject.next(true);
    this.goDate = event.date;
  }

  // isgoing(stat: string) {
  //   this.going = stat
  //   this.processingResponse()
  // }

  // processingResponse() {
  //   this.notifier.loading.next(true)
  //   let payload: responseParams = {
  //     MeetingId: this.selectedEvent.id,
  //     AcceptedUser: this.userId,
  //     ResponseType: this.going,
  //     Invitee: this.selectedEvent.meta.CreatedBy,
  //     InviteeEmail: this.user.Email,
  //     AcceptedUserEmail: this.user.Email
  //   }

  //   this.calenderService.processMeetingResponse(payload)
  //     .pipe(takeUntil(this.unsubscribe$))
  //     .subscribe({
  //       next: res => {
  //         this.notifier.loading.next(false)
  //         if (res['ResponseCode'] == '200') {
  //           this.toastr.success(res['ResponseMessage'], 'Success')
  //         } else {
  //           this.toastr.error(res['ResponseMessage'] || res, 'Success')
  //         }
  //       }, error: err => {
  //         this.notifier.loading.next(false)
  //         this.toastr.error(err.error['ResponseMessage'] || err.error, 'Success')
  //       }
  //     })
  // }

  getEventClass(event: any): boolean {
    const start: any = new Date(event.start);
    const end: any = new Date(event.end);
    const differenceInMinutes: any = (end - start) / (1000 * 60); // Convert to minutes
    if (differenceInMinutes <= 30) {
      return true;
    }
    return false;
  }

  onDateChanged(date: Date) {
    const activeDate = moment(date);
    let startDate: Date;
    let endDate: Date;
    switch (this.view) {
      case JpCalendarView.Day:
        startDate = activeDate.startOf('day').toDate();
        endDate = activeDate.endOf('day').toDate();
        break;
      case JpCalendarView.Week:
        startDate = activeDate.startOf('isoWeek').toDate();
        endDate = activeDate.endOf('isoWeek').toDate();
        break;
      case JpCalendarView.Month:
        startDate = activeDate.startOf('month').toDate();
        endDate = activeDate.endOf('month').toDate();
        break;
    }
    this.dateRange = new DateRange(startDate, endDate);
    this.dateChanged.emit(date);
    this.refresh();
  }

  onViewChanged(view: JpCalendarView) {
    this.view = view;
  }

  getMembers(meeting: IMeeting) {
    return [
      ...(meeting.MeetingOwner ? [meeting.MeetingOwner] : []),
      ...(meeting.Members || []),
    ];
  }
}
