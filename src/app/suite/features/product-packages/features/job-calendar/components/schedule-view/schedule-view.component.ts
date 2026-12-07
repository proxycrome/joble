import { Component, Inject, LOCALE_ID } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store';
import * as UserActions from '@store/user.store';
import { CalendarSchedulerEventStatus } from 'angular-calendar-scheduler';
import * as moment from 'moment';
import {
  BehaviorSubject,
  combineLatest,
  distinctUntilChanged,
  map,
  Observable,
  of,
  Subject,
  switchMap,
  takeUntil,
} from 'rxjs';
import { JOBPRO_MEETING_BASE_URL_TOKEN } from 'src/app/suite/features/shared/constants/meeting-link';
import { ISchedule } from 'src/app/suite/features/shared/models/project/schedule.model';
import { environment } from 'src/environments/environments';
import {
  JpCalendarEvent,
  JpCalendarView,
} from '../../../../../shared/models/calendar/calendar-view.model';
import { ScheduleService } from './../../../../../shared/services/schedule.service';
import { Router } from '@angular/router';
@Component({
  selector: 'app-schedule-view',
  templateUrl: './schedule-view.component.html',
  styleUrls: ['./schedule-view.component.scss'],
})
export class ScheduleViewComponent {
  private unsubscribe$: Subject<void> = new Subject();
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly view: JpCalendarView = JpCalendarView.Month;
  private currentYear$$ = new BehaviorSubject<number>(moment().year());
  private currentYear$ = this.currentYear$$
    .asObservable()
    .pipe(distinctUntilChanged());

  tenants$!: Observable<any>;
  current_date =  new Date()

  schedule$ = this.store.select(AuthActions.selectCurrentUserCompany).pipe(
    takeUntil(this.unsubscribe$),
    switchMap((comp) => {
      if (comp?.user.Id) {
        return combineLatest([
          this.scheduleService.getSchedules(comp.user.Id),
          this.currentYear$,
        ]);
      }
      return of([]);
    }),
    map(([scheduleData, year]) =>
      this.generateScheduleBasedOnYear(scheduleData, year)
    ),
    map((data) =>
      data.map((info) => {
        return {
          id: info.Id,
          start: new Date(info.StartTime),
          end: new Date(info.EndTime),
          title: info.ScheduleName,
          content: 'IMPORTANT EVENT',
          status: 'danger' as CalendarSchedulerEventStatus,
          color: { primary: '#E0E0E0', secondary: '#EEEEEE' },
          isClickable: true,
          isDisabled: false,
          draggable: false,
          resizable: {
            beforeStart: true,
            afterEnd: true,
          },
          meta: info,
        } as JpCalendarEvent;
      })
    )
  );

  constructor(
    @Inject(LOCALE_ID) public locale: string,
    @Inject(JOBPRO_MEETING_BASE_URL_TOKEN) private meetingBaseURL: string,
    private scheduleService: ScheduleService,
    private store: Store,
    private router: Router,
    private actions$: Actions
  ) {
    this.initTenantUsers();
    this.tenants$ = this.actions$.pipe(
      ofType(UserActions.getTenantUsersSuccess)
    );
  }

  setDate(date: Date) {
    this.currentYear$$.next(date.getFullYear());
  }

  createSchedule(type: string){
    this.router.navigate(['/suite/pkg/calendar/create-schedule'], {queryParams: {type: type}})
  }

  private initTenantUsers() {
    this.store
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe();
  }

  private generateScheduleBasedOnYear(
    scheduleData: ISchedule[] = [],
    year?: number
  ): ISchedule[] {
    if (!year) {
      return scheduleData;
    }
    let result: ISchedule[] = [];
    const endOfYearDate = moment([year]).endOf('year');
    //  console.log('return', moment().isoWeekday(info.Day));
    const numberOfWeeksInYear = endOfYearDate.isoWeek();
    let startWeek = 0;
    while (startWeek < numberOfWeeksInYear) {
      startWeek++;
      scheduleData.forEach((rec) => {
        const weekDate = endOfYearDate.isoWeek(startWeek);
        const dayDate = weekDate.isoWeekday(rec.Day).toISOString();
        const startDate = dayDate.split('T')[0];
        const StartTime = `${startDate}T${
          moment(rec.StartTime).toISOString().split('T')[1]
        }`;
        const EndTime = `${startDate}T${
          moment(rec.EndTime).toISOString().split('T')[1]
        }`;
        result.push({
          ...rec,
          StartTime,
          EndTime,
        });
      });
    }
    return result;
  }
}
