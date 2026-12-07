import { Component, Inject, LOCALE_ID, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environments';
import * as AuthActions from '@store/auth.store';
import * as ScheduleActions from '@store/schedule.store';
import { Store } from '@ngrx/store';
import { takeUntil, switchMap, combineLatest, of, map, Subject } from 'rxjs';
import { ScheduleService } from 'src/app/suite/features/shared/services/schedule.service';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';

@Component({
  selector: 'app-schedule-settings',
  templateUrl: './schedule-settings.component.html',
  styleUrls: ['./schedule-settings.component.scss']
})
export class ScheduleSettingsComponent implements OnInit{
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  timeList: any = ['2 hours', '4 hours', '6 hours', '8 hours', '10 hours', '12 hours', 'Custom'];
  private unsubscribe$: Subject<void> = new Subject();

  workingSchedule: any = [];
  emergencySchedule: any = [];

  constructor(
    private notifier: NotifierService,
    @Inject(LOCALE_ID) public locale: string,
    private store$: Store,
    private router: Router,private store: Store, private scheduleService: ScheduleService,) {
    this.store.select(AuthActions.selectCurrentUserId).pipe(takeUntil(this.unsubscribe$))
    .subscribe({
      next: id => {
        if(id) this.store$.dispatch(ScheduleActions.fetchSchedules({compId: id}))
      }
    })
  }

  schedule$ = this.store.select(AuthActions.selectCurrentUserCompany).pipe(
    takeUntil(this.unsubscribe$),
    switchMap((comp) => {
      if (comp?.user.Id) {
        return this.scheduleService.getSchedules(comp.user.Id);
      }
      return of([]);
    }),
    map((data) =>{return data}
    )
  );

  ngOnInit(): void {
    this.notifier.updateLoading(true)

    this.schedule$.pipe(takeUntil(this.unsubscribe$))
    // this.store$.select(ScheduleActions.selectAllSchedules)
    .subscribe({
      next: (el) =>{
        this.notifier.updateLoading(false)
        console.log(el);
        
        if(el.length > 0){
          this.workingSchedule = []
          this.emergencySchedule = []
          el.map((data: any) =>{
            if(data.ScheduleName == 'Work'){
              this.workingSchedule.push(data)
            }else{
              this.emergencySchedule.push(data)
            }
          })
        }
      }
    })    
  }

  createSchedule(type: string){
    // this.router.navigate(['/suite/pkg/calendar/create-schedule'], {queryParams: {type: type}})
    this.router.navigate(['/suite/pkg/calendar/edit-schedule'], {queryParams: {type: type}})
  }

  editSchedule(type: string, id: string){
    this.router.navigate(['/suite/pkg/calendar/edit-schedule'], {queryParams: {type: type}})
  }

  gotoCalendar(){
    this.router.navigate(['/suite/pkg/calendar'], {queryParams: {'activeTab': 'calendar'}})
  }
}
