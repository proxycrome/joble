import { IMeeting } from './../../../../../shared/models/project/meeting.model';
import { Clipboard } from '@angular/cdk/clipboard';
import { Component } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store';
import { ToastrService } from 'ngx-toastr';
import {
  BehaviorSubject,
  combineLatest,
  map,
  tap,
  of,
  Subject,
  switchMap,
  take,
  takeUntil,
} from 'rxjs';
import { withLatestFrom } from 'rxjs/operators';
import {
  IMeetingTimeFilter,
  ITeamMembersFilter,
  MeetingTimeFilterType,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { ShareViaSocialMediaService } from 'src/app/suite/features/shared/services/share-via-social-media.service';
import { environment } from 'src/environments/environments';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-user-meetings',
  templateUrl: './user-meetings.component.html',
  styleUrls: ['./user-meetings.component.scss'],
})
export class UserMeetingsComponent {
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  private unsubscribe$: Subject<void> = new Subject();
  meetings!: IMeeting[];
  private userId!: string;
  originalMemberList: any;

  /**
   * @TODO: Change to store
   */
  meetings$ = this.store.select(AuthActions.selectCurrentUserCompany).pipe(
    takeUntil(this.unsubscribe$),
    switchMap((comp) => {
      this.companyUser = comp?.user
      if (comp?.user.Id) {
        return this.meetingService.getMeetings(comp.user.Id);
      }
      return of([]);
    }),
    tap((data) => {this.meetings = data; this.meetingsFilter = data})
  );
  teamMembers$ = this.meetingService.getTeamMembers().pipe(
    withLatestFrom(this.store.select(AuthActions.selectCurrentUserCompany)),
    map(([data, company]) => {
      this.userId = company?.user.Id;
      return data.filter((rec) => rec.Id != company?.UserId);
    }),
    map((data) =>
      data.map((user) => ({
        ...user,
        email: user.Email,
        photoURL: user.ProfilePictureUrl,
        name: `${user.FirstName} ${user.LastName}`,
        avatarText: `${user.FirstName.slice(0, 1)}${user.LastName.slice(0, 1)}`,
      }))
    )
  );
  private selectedMeetingTimeFilter$$ =
    new BehaviorSubject<MeetingTimeFilterType>(0);
  selectedMeetingTimeFilter!: IMeetingTimeFilter | null;

  meetingTimeFilterOptions$ = combineLatest([
    this.meetingService.getMeetingTimeFilters(),
    this.selectedMeetingTimeFilter$$.asObservable(),
  ]).pipe(
    map(([options, selectedMeetingTime]) => {
      if (!this.selectedMeetingTimeFilter) {
        this.selectedMeetingTimeFilter =
          options.find((option) => option.value === selectedMeetingTime) ||
          null;
      }
      return options.filter((option) => option.value != selectedMeetingTime);
    })
  );

  private selectedTeamMemberFilters$$ = new BehaviorSubject<string>('');
  selectedTeamMemberFilters!: ITeamMembersFilter | null;
  teamMemberFilters$ = combineLatest([
    this.meetingService.getTeamMembersMeetingFilters(),
    this.selectedTeamMemberFilters$$.asObservable(),
  ]).pipe(
    map(([options, selectedFilter]) => {
      if (!this.selectedMeetingTimeFilter) {
        this.selectedTeamMemberFilters =
          options.find((option) => option.id === selectedFilter) || null;
      }
      return options.filter((option) => option.id != selectedFilter);
    })
  );

  private readonly editMeetingRoute = '/suite/pkg/calendar/edit-meeting';
  readonly viewMoreUrl = '/suite/pkg/calendar?activeTab=calender';
  meetingsFilter: any = [];
  companyUser: any;

  constructor(
    private meetingService: MeetingService,
    private toastr: ToastrService,
    private clipboard: Clipboard,
    private store: Store,
    private shareService: ShareViaSocialMediaService,
    private router: Router
  ) {
    this.teamMembers$.subscribe({
      next: data =>{
        if(data.length) this.originalMemberList  = [...data]
      }
    })
  }

  ngOnInit(): void {
    
  }

  setSelectedFilter(filter: IMeetingTimeFilter) {
    this.selectedMeetingTimeFilter$$.next(filter.value);
    this.selectedMeetingTimeFilter = filter;
  }

  setSelectedTeamMemberFilter(filter: ITeamMembersFilter) {
    this.selectedTeamMemberFilters$$.next(filter.id);
    this.selectedTeamMemberFilters = filter;
  }

  copyToClipboard(url?: string) {
    if (!url) return;
    this.clipboard.copy(url);
    this.toastr.info('Link copied to clipboard');
  }

  shareUrl(url?: string) {
    if (!url) return;
    this.shareService
      .openShareDialog(url, 'Hi, sharing this meeting link with you')
      .pipe(take(1))
      .subscribe();
  }

  editMeeting(meeting: IMeeting) {
    this.router.navigate([this.editMeetingRoute, meeting.Id]);
  }

  deleteMeeting(meeting: IMeeting) {
    const canDeleteMessage = confirm(
      `Are you sure you want to delete this meeting(${meeting.Name})?`
    );

    if (canDeleteMessage) {
      this.meetingService
        .deleteMeeting(meeting.Id, this.userId)
        .pipe(take(1))
        .subscribe({
          next: () =>
            (this.meetings = this.meetings.filter(
              (rec) => rec.Id != meeting.Id
            )),
          error: (err: HttpErrorResponse) => {
            const errorMessage =
              err?.error?.ResponseMessage ||
              'An error occurred. Kindly try again later';
            this.toastr.error(errorMessage, 'Oops!');
          },
        });
    }
  }

  search(search: string){
    // this.otherLists = this.originalMemberList
    if(search){
      let list = this.originalMemberList.filter((el: any)=> el.name.toLowerCase().includes(search.toLowerCase()) || el.email.toLowerCase().includes(search.toLowerCase()))
      this.teamMembers$ = of(list)
      return
    }else{
      this.teamMembers$ = of(this.originalMemberList)
    }
  }

  searchMeetings(meeting: string){
    this.meetings = this.meetingsFilter
    if(meeting){
      this.meetings = this.meetingsFilter.filter((el: any) => el.Name.toLowerCase().includes(meeting))
      return
    }
  }

  filterbyDate(date: any){
    if(date)
    this.meetingService.getMeetings(this.companyUser.Id, {startDate: date[0], endDate: date[1], dailyDate: ''})
  .subscribe({
    next: (res: any) =>{
      if(res){
        this.meetings = res.Data
        this.meetingsFilter = res.Data
      }
    }
  })
  }

  trackFnBy(index: number) {
    return index;
  }

  viewCalendar(){
    this.router.navigate(['/suite/pkg/calendar'], {queryParams: {activeTab : 'calender'}})
  }
}
