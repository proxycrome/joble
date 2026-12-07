import { Clipboard } from '@angular/cdk/clipboard';
import { Location } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, Inject, LOCALE_ID } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store';
import * as UserActions from '@store/user.store';
import { CalendarDateFormatter, DateAdapter } from 'angular-calendar';
import {
  CalendarSchedulerEventStatus,
  SchedulerDateFormatter,
} from 'angular-calendar-scheduler';
import { ToastrService } from 'ngx-toastr';
import { map, Observable, of, Subject, switchMap, take, takeUntil } from 'rxjs';
import { JOBPRO_MEETING_BASE_URL_TOKEN } from 'src/app/suite/features/shared/constants/meeting-link';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { environment } from 'src/environments/environments';
import {
  JpCalendarEvent,
  JpCalendarView,
} from '../../../../../shared/models/calendar/calendar-view.model';
import { IMeeting } from './../../../../../shared/models/project/meeting.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-meetings-page',
  templateUrl: './meetings-page.component.html',
  styleUrls: ['./meetings-page.component.scss'],
  providers: [
    {
      provide: CalendarDateFormatter,
      useClass: SchedulerDateFormatter,
    },
  ],
})
export class MeetingsPageComponent {
  private unsubscribe$: Subject<void> = new Subject();
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly monthCalendarView = JpCalendarView.Month.toString();
  private userId!: string;

  readonly goingToMeeting = ['yes', 'no', 'maybe'];

  selectedGoingToMeeting!: string;

  /**
   * @TODO: Change to store
   */
  meetings$: Observable<JpCalendarEvent[]> = this.store
    .select(AuthActions.selectCurrentUserCompany)
    .pipe(
      switchMap((comp) => {
        if (comp?.user.Id) {
          return this.meetingService.getMeetings(comp.user.Id);
        }
        return of([]);
      }),
      map((data) =>
        data.map((meta) => {
          const Members = meta?.Members?.map((user) => ({
            ...user,
            email: user.Email,
            photoURL: user.ProfilePictureUrl,
            name:
              user.FirstName && user.LastName
                ? `${user.FirstName} ${user.LastName}`
                : user.Email || 'N/A',
            avatarText:
              user.FirstName && user.LastName
                ? `${user.FirstName?.slice(0, 1)}${user.LastName?.slice(0, 1)}`
                : user.Email?.slice(0, 1) || 'N/A',
          }));
          return {
            id: meta.Id,
            start: new Date(meta.StartDate),
            end: new Date(meta.EndDate),
            title: meta.Name,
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
            meta: {
              ...meta,
              Members,
            },
          } as JpCalendarEvent;
        })
      )
    );
  tenants$!: Observable<any>;
  private readonly editMeetingRoute = '/suite/pkg/calendar/edit-meeting';

  constructor(
    @Inject(LOCALE_ID) public locale: string,
    @Inject(JOBPRO_MEETING_BASE_URL_TOKEN) private meetingBaseURL: string,
    private dateAdapter: DateAdapter,
    private meetingService: MeetingService,
    private store: Store,
    private actions$: Actions,
    private location: Location,
    private clipboard: Clipboard,
    private toastr: ToastrService,
    private router: Router
  ) {
    this.initTenantUsers();
    this.tenants$ = this.actions$.pipe(
      ofType(UserActions.getTenantUsersSuccess)
    );

    console.log(this.meetings$);
    
  }

  initTenantUsers() {
    this.store
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((comp: any) => {
        this.userId = comp.user.Id;
      });
  }
  goBack() {
    this.location.back();
  }

  copyMeetingLink(link: string) {
    if (link) {
      this.clipboard.copy(link);
      this.toastr.info('Link copied to clipboard');
    }
  }

  setGoingToMeeting(value: string) {
    this.selectedGoingToMeeting = value;
  }

  editMeeting(meeting: IMeeting) {
    this.router.navigate([this.editMeetingRoute, meeting.Id]);
  }

  cancelMeeting(meeting: IMeeting) {
    const canCancelMessage = confirm(
      `Are you sure you want to cancel this meeting(${meeting.Name})?`
    );

    if (canCancelMessage) {
      this.meetingService
        .deleteMeeting(meeting.Id, this.userId)
        .pipe(take(1))
        .subscribe({
          error: (err: HttpErrorResponse) => {
            const errorMessage =
              err?.error?.ResponseMessage ||
              'An error occurred. Kindly try again later';
            this.toastr.error(errorMessage, 'Oops!');
          },
        });
    }
  }
}
