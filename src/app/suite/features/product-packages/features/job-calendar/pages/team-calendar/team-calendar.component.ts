import { Clipboard } from '@angular/cdk/clipboard';
import { Location } from '@angular/common';
import { Component, Inject, LOCALE_ID, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store';
import { CalendarSchedulerEventStatus } from 'angular-calendar-scheduler';
import { ToastrService } from 'ngx-toastr';
import {
  BehaviorSubject,
  combineLatest,
  debounceTime,
  map,
  Observable,
  startWith,
  Subject,
  switchMap,
  takeUntil,
  withLatestFrom,
} from 'rxjs';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { environment } from 'src/environments/environments';
import {
  JpCalendarEvent,
  JpCalendarView,
} from '../../../../../shared/models/calendar/calendar-view.model';
import {
  IMeeting,
  ITeamMember,
} from './../../../../../shared/models/project/meeting.model';

interface MeetingTeamMember extends ITeamMember {
  id: string;
  email: string;
  name: string;
  photoURL: string;
  avatarText: string;
  color: string;
}

@Component({
  selector: 'app-team-calendar',
  templateUrl: './team-calendar.component.html',
  styleUrls: ['./team-calendar.component.scss'],
})
export class TeamCalendarComponent implements OnInit {
  private unsubscribe$: Subject<void> = new Subject();
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  private userId!: string;
  private readonly colorPalette: string[] = [
    '#f47721',
    '#d20962',
    '#fd5c63',
    '#008eaa',
    '#ea1d5d',
    '#002663',
    '#16214d',
    '#ee6123',
    '#123962',
    '#c90f23',
    '#613854',
  ];
  nextColor = this.colorPalette[0];

  readonly goingToMeeting = ['yes', 'no', 'maybe'];
  readonly monthCalendarView = JpCalendarView.Month.toString();

  selectedGoingToMeeting!: string;

  private searchTeamMembers$$ = new BehaviorSubject<string>('');
  private readonly searchTeamMembers$ = this.searchTeamMembers$$
    .asObservable()
    .pipe(debounceTime(200));

  private selectedTeamMembers$$ = new BehaviorSubject<MeetingTeamMember[]>([]);
  readonly selectedTeamMembers$ = this.selectedTeamMembers$$.asObservable();

  private userTenantTeamMembers$ = this.meetingService.getTeamMembers().pipe(
    startWith([]),
    withLatestFrom(this.store.select(AuthActions.selectCurrentUserCompany)),
    map(([data, currentUser]) => {
      if (currentUser) {
        this.userId = currentUser.UserId;
      }
      return data.filter((rec) => rec.Id != currentUser?.UserId);
    }),
    map((data) =>
      data.map(
        (user, index) =>
          ({
            ...user,
            id: user.Id,
            email: user.Email,
            name: `${user.FirstName} ${user.LastName}`,
            photoURL: user.ProfilePictureUrl,
            avatarText: `${user.FirstName.slice(0, 1)}${user.LastName.slice(
              0,
              1
            )}`,
            color: this.colorPalette[index],
          } as MeetingTeamMember)
      )
    )
  );

  teamMembers$ = combineLatest([
    this.userTenantTeamMembers$,
    this.searchTeamMembers$,
    this.selectedTeamMembers$,
  ]).pipe(
    map(([members, searchTerm, selectedTeamMembers]) => {
       console.log('teamMembers', members, searchTerm, selectedTeamMembers);
      const selectedTeamMembersId = selectedTeamMembers?.map((rec) => rec.Id);
      const result = members
        ?.filter((rec) => !selectedTeamMembersId.includes(rec.Id))
        ?.filter(
          ({ LastName, Email, FirstName }) =>
            FirstName.toLocaleLowerCase().includes(searchTerm) ||
            LastName.toLocaleLowerCase().includes(searchTerm) ||
            Email.toLocaleLowerCase().includes(searchTerm)
        );

       console.log('result', result);
      return result;
    })
  );

  /**
   * @TODO: Change to store
   */
  private selectedUserMeeting$ = this.selectedTeamMembers$.pipe(
    switchMap((selectedUser) => {
      const userIds = selectedUser.map((rec) => rec.Id);
      return this.meetingService.getTeamMeetingsCalendar(userIds);
    })
  );
  meetings$: Observable<JpCalendarEvent[]> = combineLatest([
    this.selectedUserMeeting$,
    this.userTenantTeamMembers$,
  ]).pipe(
    map(([result, teamMembers]) =>
      this.mapIndividualMeetings(result, teamMembers)
    ),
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
         console.log(meta?.createdBy);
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
  view: JpCalendarView = JpCalendarView.Week;
  teamMemberSearchCtrl = new FormControl<string | MeetingTeamMember>('');
  constructor(
    @Inject(LOCALE_ID) public locale: string,
    private meetingService: MeetingService,
    private store: Store,
    private location: Location,
    private clipboard: Clipboard,
    private toastr: ToastrService
  ) {}
  ngOnInit(): void {
    this.teamMemberSearchCtrl.valueChanges
      .pipe(
        startWith(''),
        takeUntil(this.unsubscribe$),
        map((value) => {
          const name =
            typeof value === 'string'
              ? value
              : `${value?.FirstName} ${value?.LastName}`;
          this.searchTeamMembers$$.next(name.toLocaleLowerCase());
        })
      )
      .subscribe();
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

  changeView(view: JpCalendarView): void {
    this.view = view;
  }

  onTeamMemberSelectionChange(event: MatAutocompleteSelectedEvent) {
    const teamMember = event.option.value as MeetingTeamMember;
    if (teamMember) {
      this.selectTeamMember(teamMember);
      this.teamMemberSearchCtrl.setValue('');
    }
  }

  removeMember(member: MeetingTeamMember) {
    let selectedTeamMembers = this.selectedTeamMembers$$.getValue();

    if (selectedTeamMembers.findIndex((rec) => rec.id == member.id) > -1) {
      selectedTeamMembers = selectedTeamMembers.filter(
        (rec) => rec.id != member.Id
      );
    }
    this.selectedTeamMembers$$.next(selectedTeamMembers);
  }

  private selectTeamMember(member: MeetingTeamMember) {
    let selectedTeamMembers = this.selectedTeamMembers$$.getValue();

    if (selectedTeamMembers.findIndex((rec) => rec.id == member.id) < 0) {
      selectedTeamMembers.push(member);
    }
    this.selectedTeamMembers$$.next(selectedTeamMembers);
  }

  private mapIndividualMeetings(
    meetings: IMeeting[],
    teamMembers: MeetingTeamMember[]
  ) {
    return meetings.map((rec) => {
      const createdBy = teamMembers.find(
        (member) => member.id == rec.CreatedBy
      );
      return {
        ...rec,
        createdBy,
      };
    });
  }
}
