import { Component, ViewChild } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { Router, ActivatedRoute } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { Subject, Observable, takeUntil, switchMap, of, map, tap } from 'rxjs';
import { ScheduleService } from 'src/app/suite/features/shared/services/schedule.service';
import { environment } from 'src/environments/environments';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import * as AuthActions from '@store/auth.store';
import * as UserActions from '@store/user.store';
import * as TodoActions from '@store/todo.store';
import { CalendarViewComponent } from '../jobble-calendar-page/children/calendar-view/calendar-view.component';
import { JpCalendarView } from 'src/app/suite/features/shared/models/calendar/calendar-view.model';
import { CalendarDateService } from 'src/app/suite/features/shared/services/calendar-date.service';
import { SuccessfulMeetingCreationComponent } from '../../../job-calendar/components/modal/successful-meeting-creation/successful-meeting-creation.component';
import { TeamSubscriptionService } from 'src/app/suite/features/shared/services/team-subscription.service';
import { GenericModalContainer } from 'src/app/suite/features/shared/modals/generic-modal-container/generic-modal-container.component';
import * as ProjectActions from '@store/project.store';
import { ProjectModel } from 'src/app/suite/features/shared/models/project/project.model';
import { MeetingModalComponent } from '../../modals/meeting-modal/meeting-modal.component';
import { selectAllTeamMemberCalendarSubscriptions } from '@store/team-member-calendar-subscription.store';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import moment from 'moment';

@Component({
  selector: 'app-calendar-dashboard',
  templateUrl: './calendar-dashboard.component.html',
  styleUrls: ['./calendar-dashboard.component.scss'],
})
export class CalendarDashboardComponent {
  private unsubscribe$: Subject<void> = new Subject();
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  showViewSelection: boolean = true;

  current_date: any;

  view: JpCalendarView = JpCalendarView.Day;
  type: string = 'general';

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
    // {
    //   title: 'home',
    //   id: 'home',
    //   route: '',
    //   canBeCreated: false,
    // },
    {
      title: 'home',
      id: 'calendar',
      route: '',
      canBeCreated: true,
    },
    {
      title: 'triggers',
      id: 'trigger',
      route: '',
      canBeCreated: true,
    },
    // {
    //   title: 'to-dos',
    //   id: 'todos',
    //   route: '/suite/pkg/project/todo-dashboard',
    //   canBeCreated: false,
    // },
  ];
  activeLink = this.tabLinks[1];
  userId!: string;

  readonly createListActions = [
    {
      title: 'You have no Schedule',
      link: 'create-schedule', // using relative path
      imgUrl: 'assets/images/job-calendar/no-schedule.png',
      buttonTitle: 'Create Schedule',
      type: 'schedule',
    },
    {
      title: 'You have no Meetings',
      link: 'create-meeting',
      imgUrl: 'assets/images/job-calendar/no-meetings.png',
      buttonTitle: 'Create Meetings',
      type: 'meeting',
    },
  ];
  display: any;
  meetings: any = [];
  schedules: any = [];
  projects: ProjectModel[] = [];
  selectedTeamMembers!: any[];
  subscribedTeamMembersProfile: TeamMemberProfile[] = [];
  calendarStartDate: Date = moment().startOf('D').toDate();

  constructor(
    private meetingService: MeetingService,
    private scheduleService: ScheduleService,
    private store: Store,
    private actions$: Actions,
    private router: Router,
    private route: ActivatedRoute,
    private dialog: MatDialog,
    private calendarService: CalendarDateService,
    private teamService: TeamSubscriptionService
  ) {
    this.initTenantUsers();
    // this.teamService.selectedTeams$
    //   .pipe(takeUntil(this.unsubscribe$))
    //   .subscribe((e) => (this.selectedTeamMembers = e));

    this.store
      .select(selectAllTeamMemberCalendarSubscriptions)
      .subscribe((subscriptions) => {
        this.subscribedTeamMembersProfile = subscriptions.map((d) => ({
          username: `${d.Profile.FirstName ?? ''} ${d.Profile.LastName ?? ''}`,
          id: d.Profile.Id,
          profilePictureUrl: d.Profile.ProfilePictureUrl,
        }));
      });
  }
  ngOnInit(): void {
    this.changeDate();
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
    this.fetchProjectsFromStore();

    const date = this.route.snapshot.queryParams['date'];
    if (date) {
      const _date = moment(date).startOf('D').toDate();
      this.calendarService.datesubject.next(_date);
      this.calendarStartDate = _date;
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  changeView(view: JpCalendarView) {
    this.calendarService.viewsubject.next(view);
  }

  changeDate() {
    this.calendarService.current_date$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((res) => {
        this.current_date = res;

        // if (res instanceof Date) {
        //   this.router.navigate([], {
        //     queryParams: {
        //       ...this.route.snapshot.queryParams,
        //       date: moment(res).format('YYYY-MM-DD'),
        //     },
        //   });
        // }
      });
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

  selectedTab(activeTab: any) {
    if (activeTab?.route) {
      this.router.navigate([activeTab.route]);
      return;
    }
    this.router.navigate([], {
      queryParams: {
        activeTab: activeTab?.id,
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

  openCreateMeetingModal() {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.minWidth = '90vw';
    dialogConfig.maxWidth = '90vw';
    // dialogConfig.backdropClass = 'back-drop'
    dialogConfig.panelClass = 'custom-popup-child';
    // dialogConfig.data = {userlist: this.selectedTeamMembers, type: 'external', external: this.externalTeamMembers}

    this.dialog
      .open(MeetingModalComponent, dialogConfig)
      .afterClosed()
      .subscribe((el: any) => {
        if (el) {
          this.calendarService.newmeetingsubject.next(true);
        }
      });
  }

  openCreateTriggerModal() {
    const dialogRef = this.dialog.open(GenericModalContainer, {
      data: { closeBtn: true, switch: 'add-trigger', data: this.projects },
    });
    dialogRef
      .afterOpened()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => {});
    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((result) => {
        if (result == 'Success')
          this.calendarService.newtriggersubject.next(true);
      });
  }

  fetchProjectsFromStore() {
    this.store
      .select(ProjectActions.selectAllProjects)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((res) => {
        if (res) {
          let data = res.filter((r) => r.Status !== 'Overdue');
          this.projects = data;
        }
      });
  }

  openTeamSide() {
    this.teamService.asidesubject.next(true);
  }

  selectDate(date: Date) {
    this.router.navigate([], {
      queryParams: {
        ...this.route.snapshot.queryParams,
        date: moment(date).format('YYYY-MM-DD'),
      },
    });
  }
}
