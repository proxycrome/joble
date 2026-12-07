import { Component, HostListener, Input } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { selectCurrentUserId } from '@store/auth.store';
import { Subject, Observable, takeUntil, Subscription } from 'rxjs';
import { menuConstants } from '../../../shared/models/menu/menu.enum';
import { UiStateService } from '../../../shared/services/ui-state.service';
import * as ScheduleActions from '@store/schedule.store';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { environment } from 'src/environments/environments';
import { TodoService } from '../../../shared/services/todo.service';
import { TeamSubscriptionService } from '../../../shared/services/team-subscription.service';

@Component({
  selector: 'app-jobble-calendar',
  templateUrl: './jobble-calendar.component.html',
  styleUrls: ['./jobble-calendar.component.scss']
})
export class JobbleCalendarComponent {
  private unsubscribe$: Subject<void> = new Subject();
  schedules$: Observable<any>;
  isShowRightBar!: boolean;
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  showToggle!: boolean;
  toggleIconUrl: string = "right-sidebar-arrow.png";
  screenWidth!: number;
  openAside = false;
  teamAside = false;

  constructor(
    private _ui: UiStateService, 
    private store$: Store, 
    private action$: Actions,
    private todoService: TodoService,
    private dialog: MatDialog,
    private teamService: TeamSubscriptionService
  ) {
    this.getTenantUser()
    this.schedules$ = this.action$.pipe(ofType(ScheduleActions.fetchSchedulesSuccess));
    this._ui.isShowRightBar$.subscribe(res => {
      this.isShowRightBar = res;
    });
    this.getScreenWidth();

    this.todoService.$todoDetailCtrl.subscribe(val => this.openAside = val)
    this.teamService.$openTeamAside.subscribe(val => {this.teamAside = val})
  }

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

  getMousePosition(event: any) {
    const sizeToShowIcon = this.screenWidth - 40;
    if (event.x > sizeToShowIcon) {
      this.showToggle = true
    } else {
      this.showToggle = false;
    }
  }

  toggle() {
    this._ui.changeIsShowRightBar(true)
  }

  changeImageUrl() {
    this.toggleIconUrl = "direction-left.png";
  }

  resetImageUrl() {
    this.toggleIconUrl = "right-sidebar-arrow.png";
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.getScreenWidth();
  }

  getScreenWidth() {
    this.screenWidth = window.innerWidth;
  }
}
