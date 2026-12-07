import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store';
import * as ScheduleActions from '@store/schedule.store';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { Subject, takeUntil, switchMap, combineLatest, of, map, take, Observable } from 'rxjs';
import { TIME_ZONES } from 'src/app/suite/features/shared/constants/timezones.constant';
import { sheduleModal } from 'src/app/suite/features/shared/models/project/schedule.model';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { ScheduleService } from 'src/app/suite/features/shared/services/schedule.service';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-edit-schedule-settings',
  templateUrl: './edit-schedule-settings.component.html',
  styleUrls: ['./edit-schedule-settings.component.scss']
})
export class EditScheduleSettingsComponent {
  private unsubscribe$: Subject<void> = new Subject();

  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly startDate: Date = moment(new Date()).toDate();
  readonly endDate: Date = moment(new Date()).add(30, 'm').toDate();
  week: any = [
    { name: 'Sunday', activated: false, time: [] },
    { name: 'Monday', activated: false, time: [] },
    { name: 'Tuesday', activated: false, time: [] },
    { name: 'Wednesday', activated: false, time: [] },
    { name: 'Thursday', activated: false, time: [] },
    { name: 'Friday', activated: false, time: [] },
    { name: 'Saturday', activated: false, time: [] },
  ]
  type: string = '';
  // schedule$ = this.store.select(AuthActions.selectCurrentUserCompany).pipe(
  //   takeUntil(this.unsubscribe$), take(1),
  //   switchMap((comp) => {
  //     if (comp?.user.Id) {
  //       this.notifier.updateLoading(true)
  //       return this.scheduleService.getSchedules(comp.user.Id)
  //     }
  //     return of([]);
  //   }),
  //   map((data) =>{return data}
  //   )
  // );
  timezone: any;
  error: boolean = false;
  userId: any;
  saveLoading: boolean = false;

  updated$: Observable<any>;
  hasError$: Observable<any>;

  new$: Observable<any>;
  newError$: Observable<any>;

  newSchedule: boolean = true;
  timeZoneList = TIME_ZONES
  timeZoneListFilter = TIME_ZONES

  constructor(
    private activatedroute: ActivatedRoute,
    private store: Store, private scheduleService: ScheduleService,
    private toastr: ToastrService,
    private notifier: NotifierService,
    private store$: Store,
    private actions$: Actions,
  ) {
    this.activatedroute.queryParams.subscribe((el: any) => {
      this.type = el['type']
    })
    this.store
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((comp: any) => {
        this.userId = comp.user.Id;
      });

    this.updated$ = this.actions$.pipe(ofType(ScheduleActions.updateSchedulesSuccess));
    this.hasError$ = this.actions$.pipe(ofType(ScheduleActions.updateSchedulesFailure));

    this.new$ = this.actions$.pipe(ofType(ScheduleActions.addSchedulesSuccess));
    this.newError$ = this.actions$.pipe(ofType(ScheduleActions.addSchedulesFailure));
  }

  ngOnInit(): void {
    this.store$.select(ScheduleActions.selectAllSchedules)
      .pipe(take(1))
      .subscribe({
        next: (el) => {
          this.notifier.updateLoading(false)
          if(el.length) this.timezone = this.timeZoneList.find((tz: any) => tz.name == el[0].TimeZone)
          el.map((data: any) => {
            if (data.ScheduleName == this.type) {
              this.week.forEach((ele: any) => {
                if (data.Day == ele.name) {
                  ele.activated = true
                  ele.meta = data
                  ele.time.push({ start: data.StartTime, end: data.EndTime, updated: false })
                }
              });

              this.newSchedule = false
            }
          })
        }
      })
  }

  ngAfterViewInit(): void {

  }

  checkTime(day: any, time: any, event?: Date, type?: string) {
    console.log(event);
    
    let error;
    day.timeError = ''
    this.error = false
    type == 'end' ? time.end = event : time.start = event
    let start = new Date(time.start).valueOf()
    let end = new Date(time.end).valueOf()
    day.updated = true
    console.log(day);
    
    if(day.time.updated) day.time.updated = true

    if (start > end) {
      error = 'End Time can not be before Start Time'
      day.timeError = error
      this.error = true
      return
    }

    // this.week.map((el: any, index: number) =>{
    //   if(index != id && el.activated){
    //     el.time.map((t: any) =>{
    //       let s = new Date(t.start).valueOf()
    //       let e = new Date(t.end).valueOf()

    //       if(s >= start && s <= end){
    //         day.timeError = 'Time has been choosen by another schedule'
    //         this.error = true
    //       }else if(e >= start && e <= end){
    //         day.timeError = 'Time has been choosen by another schedule'
    //         this.error = true
    //       }
    //     })
    //   }
    // })
  }

  setDay(event: any, day: any, id: number) {
    day.activated = event
    console.log(day, event);
    day.activated ? day.time.push({ start: this.startDate, end: this.endDate }) : day.time = []
    this.checkTime(day, day.time[0])
  }

  addTime(day: any) {
    day.time.push({ start: this.startDate, end: this.endDate, new: true })
  }

  save() {
    if (this.error) {
      this.toastr.error('Time setup error');
      return
    }
    let finalPayload: sheduleModal[] = []
    let updatePayload: sheduleModal[] = []

    console.log(this.week, 'week');
    

    for (let i = 0; i < this.week.length; i++) {
      if (this.week[i].activated) {
        let today = this.week[i].name
        if (this.week[i].meta) {
          this.week[i].time.forEach((el: any) => {
            if (el.new) {
              let payload: sheduleModal = {
                Id: this.week[i].meta.Id || '',
                Day: today,
                ScheduleName: this.type,
                Available: true,
                ScheduleIsPublic: true,
                TeamMatesCanSee: true,
                StartTime: new Date(el.start + 'Z'),
                EndTime: new Date(el.end + 'Z'),
                AvailableForMeetingsEmergencyHours: true,
                AvailableForSprintsEmergencyHours: true,
                AvailableForTasksEmergencyHours: true,
                TimeZone: this.timezone.name  ,
                UserId: this.userId
              }
              finalPayload.push(payload)
            } else if(this.week[i].updated) {
              let payload: sheduleModal = {
                Id: this.week[i].meta.Id || '',
                Day: today,
                ScheduleName: this.type,
                Available: true,
                ScheduleIsPublic: true,
                TeamMatesCanSee: true,
                StartTime: new Date(el.start + 'Z'),
                EndTime: new Date(el.end + 'Z'),
                AvailableForMeetingsEmergencyHours: true,
                AvailableForSprintsEmergencyHours: true,
                AvailableForTasksEmergencyHours: true,
                TimeZone: this.timezone.name,
                UserId: this.userId
              }
              updatePayload.push(payload)
            }
          })
        } else {
          this.week[i].time.forEach((el: any) => {
            let payload: sheduleModal = {
              Id: this.week[i].meta.Id || '',
              Day: today,
              ScheduleName: this.type,
              Available: true,
              ScheduleIsPublic: true,
              TeamMatesCanSee: true,
              StartTime: new Date(el.start + 'Z'),
              EndTime: new Date(el.end + 'Z'),
              AvailableForMeetingsEmergencyHours: true,
              AvailableForSprintsEmergencyHours: true,
              AvailableForTasksEmergencyHours: true,
              TimeZone: this.timezone.name,
              UserId: this.userId
            }

            finalPayload.push(payload)
          })
        }
      }
    }


    finalPayload.length ? this.new(finalPayload) : ''
    updatePayload.length ? this.update(updatePayload) : ''
  }

  new(payload: any) {
    this.saveLoading = true
    this.store$.dispatch(ScheduleActions.addSchedules({ schedule: payload }))

    this.new$.pipe(takeUntil(this.unsubscribe$)).subscribe({
      next: () => {
        this.saveLoading = false
        this.toastr.success('Updated Successfully', 'Success');
        this.store$.dispatch(ScheduleActions.fetchSchedules({ compId: this.userId }))
      },
    });

    this.newError$.pipe(takeUntil(this.unsubscribe$)).subscribe({
      next: err => {
        this.saveLoading = false
        const errorMessage =
          err?.error?.ResponseMessage ||
          'An error occurred. Kindly try again later';
        this.toastr.error(errorMessage, 'Oops!');
      }
    })
  }

  update(finalPayload: any) {
    this.saveLoading = true
    this.store$.dispatch(ScheduleActions.updateSchedules({ updates: finalPayload }))

    this.updated$.pipe(takeUntil(this.unsubscribe$)).subscribe({
      next: () => {
        this.saveLoading = false
        this.toastr.success('Updated Successfully', 'Success');
        this.store$.dispatch(ScheduleActions.fetchSchedules({ compId: this.userId }))
      },
    });

    this.hasError$.pipe(takeUntil(this.unsubscribe$)).subscribe({
      next: err => {
        this.saveLoading = false
        const errorMessage =
          err?.error?.ResponseMessage ||
          'An error occurred. Kindly try again later';
        this.toastr.error(errorMessage, 'Oops!');
      }
    })
  }

  onKey(value: any) {
    this.timeZoneList = this.search(value);
  }

  search(value: any) {
    let filter = value.toLowerCase();
    return this.timeZoneListFilter.filter((option: any) => option.name.toLowerCase().includes(filter));
  }
}
