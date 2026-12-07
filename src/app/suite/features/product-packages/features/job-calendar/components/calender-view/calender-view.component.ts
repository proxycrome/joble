import { ChangeDetectionStrategy, Component, Inject, Input, LOCALE_ID, OnChanges, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { Store } from '@ngrx/store';
import { JpCalendarEvent, JpCalendarView } from 'src/app/suite/features/shared/models/calendar/calendar-view.model';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import * as AuthActions from '@store/auth.store';
import * as TodoActions from '@store/todo.store';
import { Observable, Subject, catchError, forkJoin, map, mergeMap, of, retry, switchMap, take, takeUntil } from 'rxjs';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import * as moment from 'moment';
import { environment } from 'src/environments/environments';
import { MatMenuTrigger } from '@angular/material/menu';
import { MatSnackBar } from '@angular/material/snack-bar';
import { IMeeting, responseParams } from 'src/app/suite/features/shared/models/project/meeting.model';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import { getRandomColor } from 'src/app/suite/features/shared/helpers/functions.helpers';
import { WeekView, WeekViewHourSegment } from 'calendar-utils';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { AddCalendarMeetingComponent } from '../add-calendar-meeting/add-calendar-meeting.component';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { parseISO } from 'date-fns';
import { ConfirmationModal } from 'src/app/suite/features/shared/modals/confirmation-modal/confirmation-modal.component';

@Component({
  selector: 'app-calender-view',
  templateUrl: './calender-view.component.html',
  styleUrls: ['./calender-view.component.scss'],
})
export class CalenderViewComponent implements OnInit, OnChanges {
  private unsubscribe$: Subject<void> = new Subject();
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  private readonly editMeetingRoute = '/suite/pkg/calendar/edit-meeting';

  allCalender$!: Observable<any>

  @ViewChild(MatMenuTrigger) trig!: MatMenuTrigger;
  @Input() display: any;
  // external: this.calenderService.getExternalMeeting()
  calender$ = this.store.select(AuthActions.selectCurrentUserCompany).pipe(
    takeUntil(this.unsubscribe$),
    mergeMap((comp: any) => {
      return forkJoin({
        meeting: this.calenderService.getMeetings(comp?.user.Id).pipe(catchError(err => of([]))),
        trigger: this.calenderService.getTriggers(comp?.user.Id).pipe(catchError(err => of([]))),
        external: this.calenderService.getBookedExternalMeetingByUserid(comp?.user.Id).pipe(catchError(err => of([])))
      });
    }
    ),
    map((data) => {
      return data
    })
  )

  // this.todoService.fetchTodosByUserId(comp?.user.Id).pipe(catchError(err => of([])))

  todoCalendar: any = [];
  meetingCalender: any = [];
  triggerCalender: any = [];
  externalCalender: any = [];

  selectedEvent: any;

  color: any = {
    primary: '#d8edff',
    secondary: ''
  }
  originalMeeting: any = [];
  originalTodo: any = [];
  originalTrigger: any = [];
  originalExternal: any = [];

  filters: any = ['todo', 'meeting', 'trigger', 'external'];
  userId: string = '';

  hourSegmentHeight: number = 50;
  goDate!: Date;
  copied!: boolean;

  going: string = ''
  remind: boolean = true;
  user: any;
  selectedMeeting!: IMeeting;

  constructor(
    @Inject(LOCALE_ID) public locale: string,
    private snackBar: MatSnackBar,
    private toastr: ToastrService,
    private todoService: TodoService,
    private notifier: NotifierService,
    private router: Router,
    private dialog: MatDialog,
    private calenderService: MeetingService, private store: Store) {
    this.setEvents()

    this.store.select(AuthActions.selectCurrentUserId).pipe(takeUntil(this.unsubscribe$)).subscribe((el: any) => this.userId = el)
    this.store.select(AuthActions.selectCurrentUserProfile).pipe(takeUntil(this.unsubscribe$)).subscribe((el: any) => this.user = el)
  }

  setEvents() {
    this.notifier.updateLoading(true)
    this.calender$.subscribe(el => {
      this.store.select(TodoActions.selectAllTodos).subscribe(e => this.originalTodo = e)
      
      this.originalMeeting = el['meeting']
      this.originalTrigger = el['trigger']
      this.originalExternal = el['external']      

      this.setMeetingCalender(el['meeting'])
      this.setTodoCalender(this.originalTodo)
      this.setTriggerCalender(el['trigger'])
      this.setExternalCalender(el['external'])
    })
  }

  ngOnInit(): void {

  }

  ngOnChanges(changes: SimpleChanges): void {

    if (changes['display'].currentValue) {
      let dis = changes['display'].currentValue
      if (dis.val) {
        this.filters.push(dis.ty)
      } else {
        this.filters.splice(this.filters.indexOf(dis.ty), 1)
      }
      this.refresh()
    }
  }

  refresh() {
    this.meetingCalender = []
    this.todoCalendar = []
    this.triggerCalender = []
    this.externalCalender = []

    if (this.filters.includes('meeting')) {
      this.setMeetingCalender(this.originalMeeting)
    } if (this.filters.includes('todo')) {
      this.setTodoCalender(this.originalTodo)
    } if (this.filters.includes('trigger')) {
      this.setTriggerCalender(this.originalTrigger)
    } if (this.filters.includes('external')) {
      this.setExternalCalender(this.originalExternal)
    }
    if (!this.filters.includes('meeting') || !this.filters.includes('todo') || !this.filters.includes('trigger') || !this.filters.includes('external')) {
      this.allCalender$ = of([...this.meetingCalender, ...this.todoCalendar, ...this.triggerCalender, ...this.originalExternal])
    }
  }

  async setMeetingCalender(meeting: any) {
    const customMeetings = meeting.filter((e: any) => e.HasCustomFrequency)
    const dailyMeetings = meeting.filter((e: any) => e?.Frequency === 'Daily')
    for await (const meta of customMeetings) {
      const customMeetingsGenerated = this.getCustomMeetings(meta);

      // Remove first custom meeting
      meeting = meeting.filter((e: any) => e.Id !== meta?.Id);

      // Add generated meetings to meeting list
      meeting.push(...customMeetingsGenerated);
    }
    
    for await (const meta of dailyMeetings) {
      const dailyMeetingsGenerated = this.getDailyMeetings(meta, 20);

      // Remove first daily meeting
      meeting = meeting.filter((e: any) => e.Id !== meta?.Id);

      // Add generated meetings to meeting list
      meeting.push(...dailyMeetingsGenerated);
    }

    this.meetingCalender = meeting.map((meta: any) => {
      const daysLeft = this.calculateDayBeforeDue(meta.EndDate);
      const projectName = (meta as any)?.projectMgmt_Project?.Name;
      const endDate = new Date(meta.EndDate);
      const colorArray = this.getRandColors(meta.Members.length)
      return {
        id: meta.Id,
        start: new Date(meta.StartDate),
        end: endDate,
        title: meta.Name || 'N/A',
        isClickable: true,
        color: this.color,
        colorArrays: colorArray,
        type: 'meeting',
        isDisabled: false,
        draggable: false,
        resizable: {
          beforeStart: true,
          afterEnd: true,
        },
        meta: {
          ...meta,
          daysLeftText: this.getDayLeftText(daysLeft),
          Status: daysLeft < 0 ? 'Overdue' : meta.Status,
          daysLeft: daysLeft < 0 ? daysLeft * -1 : daysLeft,
          DueDate: meta.EndDate, projectName,
          subtitle: `${meta.MeetingId} - ${meta.MeetingDuration}`,
        },
      } as JpCalendarEvent;
    })

    this.allCalender$ = of([...this.meetingCalender, ...this.todoCalendar, ...this.triggerCalender, ...this.externalCalender])
    this.allCalender$.subscribe((e: any) => {})
  }

  getCustomMeetings(meta: any){
    const meetings = [];
    const repeatDays = this.parseRepeatOn(meta?.CustomFrequency?.RepeatOn);
    let currentDate = new Date(meta?.StartDate);
    let startHour = new Date(meta?.StartDate).getHours();
    let startMinute = new Date(meta?.StartDate).getMinutes();
    
    // Iterate until the endsOn date
    while (currentDate <= new Date(meta?.CustomFrequency?.EndsOn)) {
        // Check if the current day is in the repeatDays array
        if (repeatDays?.includes(currentDate.toLocaleDateString('en-US', { weekday: 'long' }))) {
          let newMeta = {...meta};
          newMeta.StartDate = currentDate.toISOString(),
          newMeta.EndTime = new Date(currentDate.getTime() + (newMeta?.MeetLength * 60 * 1000)).toISOString()
          newMeta.EndDate = new Date(currentDate.getTime() + (newMeta?.MeetLength * 60 * 1000)).toISOString()
          if (new Date(newMeta.EndTime).getTime() > new Date().getTime()){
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

  getDailyMeetings(meta: any, numberOfDays: number){
    const meetings = [];
    let currentDate = new Date(meta.StartDate);
    let startHour = new Date(meta?.StartDate).getHours();
    let startMinute = new Date(meta?.StartDate).getMinutes();

    while (meetings.length < numberOfDays) {
        // Check if the current day is not a weekend (Saturday or Sunday) if frequency is "daily"
        if (currentDate.getDay() !== 0 && currentDate.getDay() !== 6) {
          let newMeta = {...meta};
          newMeta.StartDate = new Date(currentDate.getTime()).toISOString();
          newMeta.EndTime = new Date(currentDate.getTime() + (newMeta.MeetLength * 60 * 1000)).toISOString();
          newMeta.EndDate = new Date(currentDate.getTime() + (newMeta.MeetLength * 60 * 1000)).toISOString();
          
          if (new Date(newMeta.EndTime).getTime() > new Date().getTime()){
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
    return repeatOn?.split(",").map((day: string) => day.trim());
  }

  setTriggerCalender(trigger: any) {
    let trig: any[] = []
    trigger.Data.map((meta: any) => {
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
            beforeStart: true,
            afterEnd: true,
          },
          meta: {
            ...meta,
            daysLeftText: this.getDayLeftText(daysLeft),
            Status: daysLeft < 0 ? 'Overdue' : '',
            daysLeft: daysLeft < 0 ? daysLeft * -1 : daysLeft,
            DueDate: parseISO(seq.DateAndTime),
          },
        } as JpCalendarEvent;
      })
      trig.push(tr[0])
    })

    this.triggerCalender = [...trig]

      this.allCalender$ = of([...this.meetingCalender, ...this.todoCalendar, ...this.triggerCalender, ...this.externalCalender])
  }

  testing(context: any) {
    this.selectedEvent = context
    if (this.selectedEvent?.type == 'todo') {
      this.todoService.updateTodoDetailList({ selectedId: this.selectedEvent.id, list: [this.selectedEvent.meta], meta: this.selectedEvent })
      this.todoService.updateTodoDetailCtrl(true)
    }
  }

  addHours(date: Date, hours: number) {
    date.setHours(date.getHours() + hours);
    return date;
  }

  setTodoCalender(todo: any) {
    this.todoCalendar = todo.map((meta: any) => {
      const daysLeft = this.calculateDayBeforeDue(meta.EndDate);
      const projectName = (meta as any)?.projectMgmt_Project?.Name;
      const endDate = daysLeft > 1 ? moment(meta.StartDate).endOf('hour').toDate() : new Date(meta.EndDate);

      return {
        id: meta.Id,
        start: new Date(meta.StartDate),
        end: moment(meta.StartDate).endOf('hour').toDate(),
        title: meta.TodoSummary || 'N/A',
        isClickable: true,
        type: 'todo',
        color: this.color,
        isDisabled: true,
        draggable: false,
        resizable: {
          beforeStart: false,
          afterEnd: false,
        },
        meta: {
          ...meta,
          daysLeftText: this.getDayLeftText(daysLeft),
          Status: daysLeft < 0 ? 'Overdue' : meta.Status,
          daysLeft: daysLeft < 0 ? daysLeft * -1 : daysLeft,
          DueDate: meta.EndDate, projectName,
          subtitle: `${meta.TodoId} - ${meta.TodoName}`,
        },
      } as JpCalendarEvent;
    })

    this.allCalender$ = of([...this.meetingCalender, ...this.todoCalendar, ...this.triggerCalender, ...this.externalCalender])
  }

  setExternalCalender(external: any) {
    this.notifier.updateLoading(false)
    this.externalCalender = external.Data.map((meta: any) => {
      const daysLeft = this.calculateDayBeforeDue(meta.BookedOn);
      const endDate = moment(meta.SelectedDateAndTime).add(1, 'hour').toDate();
      const colorArray = this.getRandColors(meta.GuestEmails.split(',').length + 1)

      return {
        id: meta.Id,
        start: new Date(meta.SelectedDateAndTime),
        end: endDate,
        title: meta.ExternalMeeting.MeetingName || 'N/A',
        isClickable: true,
        type: 'external',
        color: this.color,
        colorArrays: colorArray,
        isDisabled: false,
        draggable: false,
        resizable: {
          beforeStart: true,
          afterEnd: true,
        },
        meta: {
          ...meta,
          daysLeftText: this.getDayLeftText(daysLeft),
          Status: daysLeft < 0 ? 'Overdue' : meta.Status,
          daysLeft: daysLeft < 0 ? daysLeft * -1 : daysLeft,
          DueDate: meta.BookedOn,
          subtitle: `${meta.ExternalMeeting.Description}`,
        },
      } as JpCalendarEvent;
    })

    this.allCalender$ = of([...this.meetingCalender, ...this.todoCalendar, ...this.triggerCalender, ...this.externalCalender])
  }

  private calculateDayBeforeDue(dueDate: Date) {
    return moment(dueDate).diff(moment());
  }

  private getDayLeftText(daysLeft: number) {
    if (daysLeft == 1) return '1 day left';
    else if (daysLeft == 0) return 'Today left';
    else if (daysLeft < 0) return 'Overdue';
    return `${daysLeft} days left`;
  }

  test(move: any) {
    
  }

  editMeeting(meeting: IMeeting) {
    this.router.navigate([this.editMeetingRoute, meeting.Id]);
  }

  deleteMeeting(meeting: IMeeting) {
    
    this.selectedMeeting = meeting
    this.confirmationDialog(`Are you sure you want to delete this meeting (${meeting.Name})?`, 'Delete Meeting')
  }

  confirmationDialog(question: string, key: string): void {
    const dialogRef = this.dialog.open(ConfirmationModal, {
      data: { question: question, key: key }
    });
    dialogRef.afterOpened().subscribe(() => {
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.calenderService
        .deleteMeeting(this.selectedMeeting.Id, this.userId)
        .pipe(take(1))
        .subscribe({
          next: () =>{
            this.setEvents()
            this.trig.closeMenu()
          },
          error: (err: HttpErrorResponse) => {
            const errorMessage =
              err?.error?.ResponseMessage ||
              'An error occurred. Kindly try again later';
            this.toastr.error(errorMessage, 'Oops!');
          },
        });
      }
    })
  }

  change(type: string) {
  }

  trigger() {
    this.trig.closeMenu()
  }

  meeting(meta: any) {
    let link = meta.MeetingLink.replace('/suite/pkg/join-meeting', '').replace('?meeting-name=', '/')
    window.open(link, '_blank')
  }

  meetingLink(linked: any) {
    let link = linked.replace('/suite/pkg/join-meeting', '').replace('?meeting-name=', '/')
    window.open(link, '_blank')
  }

  link(link: string) {
    let l = link.replace('/suite/pkg/join-meeting', '').replace('?meeting-name=', '/')
    return l
  }

  copy(meta: any) {
    if (meta) {
      // this.snackBar.open('Copied Successful', 'Dismiss', {
      //   duration: 2000
      // })
      this.copied = true
      setTimeout(() => {
        this.copied = false
      }, 1000);
      this.toastr.info('Copied Successfully', 'Copied')
    }
  }

  getInitials(text: any) {
    return `${text.FirstName.slice(0, 1)}${text.LastName.slice(0, 1)}`
  }

  getInitials2(text: string) {
    let t = text.split(' ')
    return `${t[0].slice(0, 1)}${t[1]?.slice(0, 1) || ''}`
  }

  getRandColors(length: number) {
    return getRandomColor(length)
  }

  tester(event: any) {
    if (event.date) {
      this.newMeeting(event)
    }
  }

  newMeeting(event: any) {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.minWidth = '500px';
    dialogConfig.maxWidth = '100%';
    // dialogConfig.maxWidth = '100%';
    dialogConfig.backdropClass = 'back-drop'
    dialogConfig.panelClass = 'custom-popup-child'
    dialogConfig.data = event;

    this.dialog.open(AddCalendarMeetingComponent, dialogConfig)
      .afterClosed().subscribe((el: any) => {
        if (el) {
          this.setEvents()
        }
      })
  }

  gotoday(event: any) {
    this.goDate = event.date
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
}
