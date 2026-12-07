import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store';
import * as UserActions from '@store/user.store';
import * as TodoActions from '@store/todo.store';
import { Observable, Subject, map, of, takeUntil } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { ScheduleService } from 'src/app/suite/features/shared/services/schedule.service';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-job-calendar-page',
  templateUrl: './job-calendar-page.component.html',
  styleUrls: ['./job-calendar-page.component.scss'],
})
export class JobCalendarPageComponent implements OnInit {
  private unsubscribe$: Subject<void> = new Subject();
  tenants$!: Observable<any>;
  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  current_date = new Date();

  OPTIONS = [
    {
      label: 'Internal',
      value: true,
    },
    {
      label: 'External',
      value: false,
    },
  ];

  meetings$ = this.store.select(AuthActions.selectCurrentUserCompany).pipe(
    takeUntil(this.unsubscribe$),
    switchMap((comp) => {
      if (comp?.user.Id) {
        return this.meetingService.getMeetings(comp.user.Id);
      }
      return of([]);
    }),
    map((data) => (this.meetings = data.slice(0, 4)))
  );

  schedule$ = this.store.select(AuthActions.selectCurrentUserCompany).pipe(
    takeUntil(this.unsubscribe$),
    switchMap((comp) => {
      if (comp?.user.Id) {
        return this.scheduleService.getSchedules(comp.user.Id);
      }
      return of([]);
    }),
    map((data) => (this.schedules = data))
  );

  readonly tabLinks = [
    {
      title: 'home',
      id: 'home',
      route: '',
      canBeCreated: false,
    },
    {
      title: 'calender',
      id: 'calender',
      route: '',
      canBeCreated: true,
    },

    // { title: 'triggers', id: 'trigger', route: '', canBeCreated: true },
    // { title: 'todos', id: 'todos', route: '', canBeCreated: false },
  ];
  activeLink = this.tabLinks[1];
  userId!: string;

  readonly createListActions = [
    {
      title: 'You have no Schedule',
      link: 'create-schedule', // using relative path
      imgUrl: 'assets/images/job-calendar/no-schedule.png',
      buttonTitle: 'Create Schedule',
    },
    {
      title: 'You have no Meetings',
      link: 'create-meeting',
      imgUrl: 'assets/images/job-calendar/no-meetings.png',
      buttonTitle: 'Create Meetings',
    },
  ];
  display: any;
  meetings: any = [];
  schedules: any = [];

  constructor(
    private meetingService: MeetingService,
    private scheduleService: ScheduleService,
    private store: Store,
    private actions$: Actions,
    private router: Router,
    private route: ActivatedRoute,
    private dialog: MatDialog
  ) {
    this.initTenantUsers();
    this.tenants$ = this.actions$.pipe(
      ofType(UserActions.getTenantUsersSuccess)
    );
  }
  ngOnInit(): void {
    this.route.queryParams
      .pipe(
        takeUntil(this.unsubscribe$),
        tap((params) => {
          if (params && params?.['activeTab']) {
            this.activeLink =
              this.tabLinks.find((link) => link.id === params['activeTab']) ||
              this.tabLinks[0];
          } else {
            this.activeLink = this.tabLinks[0];
          }
        })
      )
      .subscribe();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  initTenantUsers() {
    this.store
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((comp: any) => {
        this.userId = comp.user.Id;
        this.store.dispatch(
          TodoActions.fetchTodosByUserId({
            userId: this.userId,
            page: {
              pageNumber: 1,
              pageSize: 100,
              statusParam: '',
              app: 'Joble',
            },
          })
        );
      });
  }

  trackFnBy(index: number) {
    return index;
  }

  selectedTab(activeTab: string) {
    this.router.navigate([], {
      queryParams: {
        activeTab,
      },
      relativeTo: this.route,
    });
  }

  createAction() {
    if (this.activeLink.route) {
      this.navigateToSelectedRoute(this.activeLink.route);
    }
  }

  private navigateToSelectedRoute(theRoute: string) {
    this.router.navigate([theRoute], {
      relativeTo: this.route,
    });
  }

  emit(value: any, type: string) {
    this.display = { val: value, ty: type };
  }
}
