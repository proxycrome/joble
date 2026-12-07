import { Component, Input, ViewEncapsulation } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, Subject, Subscription, switchMap, takeUntil } from 'rxjs';
import { menuConstants } from 'src/app/suite/features/shared/models/menu/menu.enum';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import * as ScheduleActions from '@store/schedule.store';
import { selectCurrentUserId } from '@store/auth.store';
import { Actions, ofType } from '@ngrx/effects';

@Component({
  selector: 'app-job-calendar-layout',
  templateUrl: './job-calendar-layout.component.html',
  styleUrls: ['./job-calendar-layout.component.scss'],
  encapsulation: ViewEncapsulation.None,
})

export class JobCalendarLayoutComponent {
  private unsubscribe$: Subject<void> = new Subject();
  schedules$: Observable<any>;
  isShowRightBar!: boolean;

  constructor(
    private _ui: UiStateService, 
    private store$: Store, 
    private action$: Actions,
    ) {
    this.getTenantUser()
    this.schedules$ = this.action$.pipe(ofType(ScheduleActions.fetchSchedulesSuccess));
    this._ui.isShowRightBar$.subscribe(res => {
      this.isShowRightBar = res;
    });
  }
  @Input() openAside = false;

  getTenantUser() {
    this.store$.select(selectCurrentUserId).pipe(
      takeUntil(this.unsubscribe$),
    ).subscribe(userid => userid ? this.store$.dispatch(ScheduleActions.fetchSchedules({ compId: userid })) : '')
  }

  widthStyle = '';
  subscriptions: Subscription = new Subscription();
  currentSidebarWidth: number = menuConstants.PKG_SIDEBAR_FULL_WIDTH_PX;

  ngOnInit(): void {
    this.subscriptions.add(
      this._ui.$sidebarWidth.subscribe((width: number) => {
        this.currentSidebarWidth = width;
        this.computeDashboardWidth();
      })
    );
  }

  computeDashboardWidth() {
    this.widthStyle = `calc(100vw - ${this.currentSidebarWidth}px)`;
  }
}
