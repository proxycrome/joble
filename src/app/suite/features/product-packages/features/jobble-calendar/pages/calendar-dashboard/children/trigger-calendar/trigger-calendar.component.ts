import { Component, Inject, LOCALE_ID } from '@angular/core';
import { parseISO } from 'date-fns';
import { Observable, Subject, catchError, forkJoin, map, mergeMap, of, take, takeUntil } from 'rxjs';
import { JpCalendarEvent, JpCalendarView } from 'src/app/suite/features/shared/models/calendar/calendar-view.model';
import * as moment from 'moment';
import * as AuthActions from '@store/auth.store';
import { Store } from '@ngrx/store';
import { CalendarDateService } from 'src/app/suite/features/shared/services/calendar-date.service';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { environment } from 'src/environments/environments';
import { ConfirmationModalComponent } from '../../../../modals/confirmation-modal/confirmation-modal.component';
import { MatDialog } from '@angular/material/dialog';
import { TriggerService } from 'src/app/suite/features/shared/services/trigger.service';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import * as TriggerActions from '@store/trigger.store';
import { Actions, ofType } from '@ngrx/effects';

@Component({
  selector: 'app-trigger-calendar',
  templateUrl: './trigger-calendar.component.html',
  styleUrls: ['./trigger-calendar.component.scss']
})
export class TriggerCalendarComponent {
  allCalender$!: Observable<any>
  triggerCalender: any[] = [];
  originalTrigger: any = [];
  color: any = {
    primary: '#d8edff',
    secondary: ''
  }
  goDate!: Date;
  private unsubscribe$: Subject<void> = new Subject();
  view: JpCalendarView = JpCalendarView.Month;
  
  selectedEvent: any;
  calender$: any;
  deleted$: Observable<any>;
  hasError$: Observable<any>;
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  
  constructor(
    @Inject(LOCALE_ID) public locale: string,
    private notifier: NotifierService,
    private calService: CalendarDateService,
    private calenderService: MeetingService,
    private triggerService: TriggerService,
    private store: Store,
    private dialog: MatDialog,
    private toastr: ToastrService,
    private actions$: Actions, 
  ){
    this.setEvents();

    this.calService.newTrigger$.pipe(
      takeUntil(this.unsubscribe$)
    ).subscribe( res => {
      if (res) this.setEvents();
    })

    this.deleted$ = this.actions$.pipe(ofType(TriggerActions.removeTriggerSuccess));
    this.hasError$ = this.actions$.pipe(ofType(TriggerActions.removeTriggerFailure));
  }
  
  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  setEvents() {
    this.notifier.updateLoading(true)
    this.calender$ = this.store.select(AuthActions.selectCurrentUserCompany).pipe(
      takeUntil(this.unsubscribe$),
      mergeMap((comp: any) => {
        return forkJoin({
          trigger: this.calenderService.getTriggers(comp?.user.Id).pipe(catchError(err => of([]))),
        });
      }
      ),
      map((data) => {
        return data
      })
    )
    .subscribe(el => {
      console.log({el});
      
      this.originalTrigger = el['trigger']
      this.setTriggerCalender(el['trigger'])
      this.calService.newtriggersubject.next(false)
      this.notifier.updateLoading(false)
    })
  }

  setTriggerCalender(trigger: any) {
    console.log({trigger});
    
    let trig: any[] = []
    const sequenceTriggers: any[] = [];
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
      sequenceTriggers.push(tr)
      trig.push(tr[0])
      // trig.push(...tr)
    })
    
    this.triggerCalender = [...trig]
    this.allCalender$ = of([...this.triggerCalender])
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
  
  gotoday(event: any){
    this.goDate = event.date
  }

  testing(context: any) {
    this.selectedEvent = context
  }

  // /api/projecttrigger/delete/{id}

  deleteTrigger(trigger: any) {    
    this.confirmationDialog(trigger, `Are you sure you want to delete this trigger (${trigger.title})?`, 'Delete Trigger')
  }

  confirmationDialog(trigger: any, question: string, key: string): void {
    const dialogRef = this.dialog.open(ConfirmationModalComponent, {
      data: { question: question, key: key, type: 'trigger' },
      panelClass: 'confirmation-modal',
    });
    dialogRef.afterOpened().subscribe(() => {
    });
    dialogRef.afterClosed().subscribe(result => {
      
      if (result) {
        this.store.dispatch(TriggerActions.removeTrigger(trigger));

        this.deleted$.pipe(takeUntil(this.unsubscribe$)).subscribe({
          next: ({ trig }) => {
            this.toastr.info('Trigger deleted successfully and will be removed on your calender', 'Trigger Deleted');
            this.store.dispatch(TriggerActions.fetchTriggers())
          }
        })
      }
    })
  }
}
