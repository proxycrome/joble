import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { environment } from 'src/environments/environments';
// NGRX
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import * as ProjectActions from '@store/project.store';
import * as TeamActions from '@store/team.store';
import { ProjectModel } from 'src/app/suite/features/shared/models/project/project.model';
import * as AuthActions from '@store/auth.store';
import * as UserActions from '@store/user.store';
import * as TeamMemberActions from '@store/team-member.store';
// RXJS
import { Observable, Subject, Subscription, takeUntil } from 'rxjs';
import { selectProjectById } from '@store/project.store';
import { SprintModel } from 'src/app/suite/features/shared/models/project/sprint.model';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';
import { UserService } from 'src/app/suite/features/shared/services/user.service';
import { CompanyModel } from 'src/app/suite/features/shared/models/company/company.model';
import { ToastrService } from 'ngx-toastr';
import { TeamModel, TeamResultModel } from 'src/app/suite/features/shared/models/team/team.model';
import { TeamMemberService } from 'src/app/suite/features/shared/services/team-member.service';

@Component({
  selector: 'app-members-dashboard-page',
  templateUrl: './members-dashboard-page.component.html',
  styleUrls: ['./members-dashboard-page.component.scss']
})
export class MembersDashboardPageComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;

  subscriptions: Subscription = new Subscription();
  private unsubscribe: Subject<void> = new Subject();

  selectedTab = "All Teams";
  viewType = 'grid';
  teams: TeamResultModel[] = [];
  isLoading = false;

  // searchResults$: Observable<any>;
  tenants$: Observable<any>;
  hasError$: Observable<any>;

  allUsers: any;
  cachedUsers: any;
  userCompany: CompanyModel = new CompanyModel;

  constructor(
    private store$: Store,
    private router: Router,
    private location: Location,
    private user$: UserService,
    private route: ActivatedRoute,
    private notifier: NotifierService,
    private team$: TeamMemberService,
    private actions$: Actions,
    private toastr: ToastrService,
  ) {

    let currentUrl = this.router.url;

    if (currentUrl.includes('/suite/pkg/project/team/members')) this.selectedTab = 'All Team Members';

    this.store$.dispatch(TeamActions.fetchTeams({page: 1, pageSize: 10}));

    this.actions$.pipe(ofType(TeamActions.fetchTeamsSuccess))
      .subscribe(({ result }) => {
        if (result.length) {
          let res = Object.assign([], result)
          this.teams = res.reverse();
        }
      });

    this.subscriptions.add(
      this.actions$.pipe(ofType(TeamActions.removeTeamSuccess))
        .subscribe(data => { this.store$.dispatch(TeamActions.fetchTeams({page: 1, pageSize: 10})); }))

    this.notifier.$isLoading.pipe(takeUntil(this.unsubscribe)).subscribe(loading => this.isLoading = loading);

    // this.tenants$ = this.actions$.pipe(ofType(UserActions.getTenantUsersSuccess)); //-- All User Endpoint
    this.hasError$ = this.actions$.pipe(ofType(TeamMemberActions.fetchTeamMembersFailure));
    this.tenants$ = this.actions$.pipe(ofType(TeamMemberActions.fetchTeamMembersSuccess));


    this.store$.dispatch(TeamMemberActions.fetchTeamMembers({}));

    this.tenants$.subscribe({
      next: (res: any) => {
         console.log(res);
        // this.allUsers = res.result.items; //-- All User Endpoint
        this.allUsers = res.result;
        this.cachedUsers = this.allUsers;
      }
    });

    this.hasError$.subscribe({
      next: ({ err }) => {
         console.log(err)
        if (err.status == 401) {
          this.toastr.warning('Token expired, kindly login again!', 'Session Timeout');
          this.store$.dispatch(AuthActions.logoutUser())
        }
        else
          this.toastr.error('Please try again', 'An Issue Occurred!')
      }
    });

    // Get emails from dialog
    this.user$.selectedExternalMemberAvatars
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(emails => {
         console.log(emails);
        if (emails.length)
          this.postInvite(emails)
      })
  }

  postInvite(emails: string[]) {
    if (emails.length) {
      this.store$.dispatch(TeamMemberActions.inviteTeamMemberToTenant({ invitePayload: emails }));
    }

    this.actions$.pipe(ofType(TeamMemberActions.inviteTeamMemberToTenantSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(({ res }) => {
         console.log(res);
        this.toastr.info(res.ResponseMessage, 'Invited Successfully');
      })

      this.actions$.pipe(ofType(TeamMemberActions.inviteTeamMemberToTenantFailure))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(({err}) =>{
        this.toastr.error(err?.error.ResponseMessage || err?.err.Message, 'Invite Failed');
      })

    // this.actions$.pipe(ofType(TeamMemberActions.inviteTeamMemberToTenantFailure))
    //     .pipe(takeUntil(this.unsubscribe))
    //     .subscribe(({err}) => {
    //        console.log(err);
    //       this.toastr.error('Failed to Invite', err.message);
    //     })
  }


  searchUsers(term: string) {
     console.log(term);
    this.cachedUsers = this.allUsers;

    if (term && this.allUsers.length) {
      this.cachedUsers = this.cachedUsers.filter(
        (user: any) => {
           console.log(user);

          // return user.user.FirstName.toLowerCase().includes(term.toLowerCase()) //-- All User Endpoint
          // || user.user.LastName.toLowerCase().includes(term.toLowerCase());
          return user.FirstName.toLowerCase().includes(term.toLowerCase())
            || user.LastName.toLowerCase().includes(term.toLowerCase())
            || user.Email.toLowerCase().includes(term.toLowerCase());
        })
    }
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();

    this.subscriptions.unsubscribe();
  }

  goBack() {
    this.location.back();
  }

  ngOnInit(): void {
  }

}
