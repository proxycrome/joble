import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { environment } from 'src/environments/environments';
// NGRX
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import * as projectActions from '@store/project.store';
import * as AuthActions from '@store/auth.store';
import * as UserActions from '@store/user.store';
import * as TeamMemberActions from '@store/team-member.store';
import * as TeamActions from '@store/team.store';
// RXJS
import { Observable, Subject, Subscription, takeUntil } from 'rxjs';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { UserService } from 'src/app/suite/features/shared/services/user.service';
import { ToastrService } from 'ngx-toastr';
import { AddMemberTeamComponent } from '../add-member-team/add-member-team.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';

@Component({
  selector: 'app-single-team-page',
  templateUrl: './single-team-page.component.html',
  styleUrls: ['./single-team-page.component.scss']
})
export class SingleTeamPageComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
  private unsubscribe: Subject<void> = new Subject();
  subscriptions: Subscription = new Subscription();

  viewType = 'grid';

  hasError$: Observable<any>;
  members$: Observable<any>;

  allUsers: any;
  cachedUsers: any;

  teamId = '';
  teamName = '';
  teamMembers: any[] = [];
  projects: any[] = [];

  currentUser: any = {}
  userCompany: any = {}

  constructor(
    private store$: Store,
    private router: Router,
    private location: Location,
    private user$: UserService,
    private route: ActivatedRoute,
    private notifier: NotifierService,
    private actions$: Actions,
    private dialog: MatDialog,
    private toastr: ToastrService,
  ) {
    let teamId = this.route.snapshot.params['teamId'];
    if (teamId) this.teamId = teamId;

    let teamName = this.route.snapshot.params['teamName'];
    if (teamName) this.teamName = teamName;

    this.initTenantUser();

    // Uncomment when endpoint begins working
    this.store$.dispatch(TeamMemberActions.fetchTeamMembersByTeamId({ teamId: this.teamId }));

    this.hasError$ = this.actions$.pipe(ofType(TeamMemberActions.fetchTeamMembersByTeamIdFailure));
    this.members$ = this.actions$.pipe(ofType(TeamMemberActions.fetchTeamMembersByTeamIdSuccess));

    this.members$.pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (res: any) => {
        console.log(res);
        let users: any = [];
        res.result.forEach((user: any) => {
          if ('Users' in user) users.push(user.Users)
        });
        this.allUsers = users;
        this.cachedUsers = this.allUsers;
      }
    });

    this.hasError$.pipe(takeUntil(this.unsubscribe)).subscribe({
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

    this.getAllProjects();

    // Get emails from dialog
    this.user$.selectedExternalMemberAvatars
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(emails => {
        if (emails.length)
          this.postInvite(emails);
      });
  }

  postInvite(emails: string[]) {
    if (emails.length && this.teamId && this.currentUser['Id']) {
      let data = {
        TeamId: this.teamId,
        ExternalMemberEmails: emails,
        UserId: this.currentUser['Id']
      }

      this.store$.dispatch(TeamMemberActions.inviteTeamMemberToTeam({ invitePayload: data }));
    }

    this.actions$.pipe(ofType(TeamMemberActions.inviteTeamMemberToTeamSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(({ res }) => {
        console.log(res);
        this.toastr.info('Invited Successfully', `${emails.join(', ')}`);
      })

    // this.actions$.pipe(ofType(TeamMemberActions.inviteTeamMemberToTeamFailure))
    // .pipe(takeUntil(this.unsubscribe))
    // .subscribe(({err}) => {
    //   console.log(err);
    //   this.toastr.error('Failed to Invite', err.message);
    // })
  }

  initTenantUser() {
    this.store$
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((comp: any) => {
        console.log(comp);

        this.userCompany = comp;
        this.currentUser = comp.user;
      });
  }

  selectedProjects(selection: string[]) {
     console.log(selection)
    // this.ProjectIds = selection.filter(id => id != '-1');
    // this.loadTimeSheetDashboardData()
  }

  selectedMembers(members: any) {
     console.log(members);
  }

  getAllProjects() {
    this.store$.select(projectActions.selectAllProjects)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(projects => {
        let new_projects = projects.filter(project => project != undefined)

        let res = Object.assign([], new_projects)
        this.projects = res.map((proj: any) => ({ name: proj.Name, id: proj.Id }));
      })
  }

  addMember() {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.width = '30%';
    // dialogConfig.maxWidth = '100%';
    dialogConfig.backdropClass = 'back-drop'
    dialogConfig.panelClass = 'custom-popup-child'
    dialogConfig.data = { team: { name: this.teamName, id: this.teamId }, list: this.cachedUsers }

    this.dialog.open(AddMemberTeamComponent, dialogConfig)
      .afterClosed().subscribe((el: any) => {
        if (el) {
          this.store$.dispatch(TeamMemberActions.fetchTeamMembersByTeamId({ teamId: this.teamId }));
        }
      })
  }

  goBack() {
    this.location.back();
  }

  onDelete() {
    let choice = confirm("Are you sure you want to delete this Team?")

    if (choice)
      this.subscriptions.add(
        this.store$.dispatch(TeamActions.removeTeam({ id: this.teamId })));

    this.subscriptions.add(
      this.actions$.pipe(ofType(TeamActions.removeTeamSuccess))
        .subscribe(data => {
          this.toastr.info('', data.message);
          setTimeout(() => this.router.navigate(['/suite/pkg/project/team/']), 100);
        }))

    this.subscriptions.add(
      this.actions$.pipe(ofType(TeamActions.removeTeamFailure))
        .subscribe(data => { this.toastr.error('', 'Failed to delete!') }))
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();

    this.subscriptions.unsubscribe();
  }
}
