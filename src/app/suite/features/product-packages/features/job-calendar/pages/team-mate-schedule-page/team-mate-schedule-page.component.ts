import { Component, Inject, LOCALE_ID, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store';
import * as UserActions from '@store/user.store';
import { CalendarSchedulerEventStatus } from 'angular-calendar-scheduler';
import * as moment from 'moment';
import { Location } from '@angular/common';
import {
  BehaviorSubject,
  combineLatest,
  distinctUntilChanged,
  filter,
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
import { MatMenuTrigger } from '@angular/material/menu';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
@Component({
  selector: 'app-team-mate-schedule-page',
  templateUrl: './team-mate-schedule-page.component.html',
  styleUrls: ['./team-mate-schedule-page.component.scss'],
})
export class TeamMateSchedulePageComponent {
  private unsubscribe$: Subject<void> = new Subject();
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly view: JpCalendarView = JpCalendarView.Month;
  @ViewChild(MatMenuTrigger) trig!: MatMenuTrigger;
  private currentYear$$ = new BehaviorSubject<number>(moment().year());
  private currentYear$ = this.currentYear$$
    .asObservable()
    .pipe(distinctUntilChanged());

  tenants$!: Observable<any>;
  userName!: string;

  weekArray: any = [
    {day: 'Sunday', display: 'Sun', time: []},
    {day: 'Monday', display: 'Mon', time: []},
    {day: 'Tuesday', display: 'Tue', time: []},
    {day: 'Wednesday', display: 'Wed', time: []},
    {day: 'Thursday', display: 'Thu', time: []},
    {day: 'Friday', display: 'Fri', time: []},
    {day: 'Saturday', display: 'Sat', time: []},
  ]
  weekArrayFilter: any = [];
  event: any;

  schedule$ = combineLatest([this.route.params, this.route.queryParams]).pipe(
    map(([params, queryParams]) => {
      this.notifier.updateLoading(true);
      this.userName = `${queryParams['name'] || 'Team mate'}'s `;
      return params['id'];
    }),
    filter((id) => !!id),
    switchMap((id) => {
      if (id) {
        return combineLatest([
          this.scheduleService.getSchedules(id).pipe(takeUntil(this.unsubscribe$)),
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
  scheduleList: any;

  constructor(
    @Inject(LOCALE_ID) public locale: string,
    @Inject(JOBPRO_MEETING_BASE_URL_TOKEN) private meetingBaseURL: string,
    private scheduleService: ScheduleService,
    private store: Store,
    private actions$: Actions,
    private route: ActivatedRoute,
    private location: Location,
    private router: Router,
    private notifier: NotifierService,
  ) {
    this.initTenantUsers();
    this.tenants$ = this.actions$.pipe(
      ofType(UserActions.getTenantUsersSuccess)
    );

    this.schedule$.pipe(takeUntil(this.unsubscribe$)).subscribe((el: any) =>{
      this.scheduleList = el
      this.notifier.updateLoading(false),
      this.calculateWeek()
    })
  }

  calculateWeek(){
    console.log(this.scheduleList);
    
    if(this.scheduleList.length){
      this.weekArrayFilter = this.weekArray
      this.weekArrayFilter.filter((day: any) =>{
        day.time = this.getTimeArray()
      })
      this.weekArray = this.setDayHours(this.scheduleList)
    }
  }

  setDayHours(work: any){
    if(work.length){
      for (let i = 0; i < work.length; i++) {
        this.weekArrayFilter.filter((day: any) =>{
          if(day.day == work[i].meta.Day){
            if(!day.time.length) day.time = this.getTimeArray()
             let ta = this.convBreakDown(work[i].meta)
             if(ta.length){
              day.time.find((t: any) => {
                if(ta.includes(t.t)) {
                  t.data.push(work[i].meta)
                  t.s = true
                }
              })
             }
          }
        })        
      }
    }
    console.log(this.weekArrayFilter);
    
    return this.weekArrayFilter
  }

  convBreakDown(meta: any){
    let a: any = []
    if(meta){
      let start = new Date(meta.StartTime).getHours()
      let end = new Date(meta.EndTime).getHours()
      while (end >= start) {
        a.push(start)
        start++
      }
    }
    return a
  }
  
  getTimeArray(){
    let a: any = []
    for (let i = 0; i < 24; i++) {
      a.push({t: i, s: false, data: []})
    } return  a
  }

  setDate(date: Date) {
    this.currentYear$$.next(date.getFullYear());
  }

  goBack() {
    this.location.back();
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

  gotoedit(type: string){
    this.router.navigate(['/suite/pkg/calendar/edit-schedule'], {queryParams: {type: type}})
  }

  trigger() {
    this.trig.closeMenu()
  }
}
