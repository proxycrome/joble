// Angular
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { environment } from 'src/environments/environments';
// RXJS
import { Subject } from 'rxjs/internal/Subject';
import { Observable, takeUntil } from 'rxjs';
import * as UserActions from '@store/user.store';
import * as AuthActions from '@store/auth.store';
// NGRX
import * as TeamActions from '@store/team.store';
import * as MembersActions from '@store/team-member.store';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { Location } from '@angular/common';
import { CompanyModel } from 'src/app/suite/features/shared/models/company/company.model';
import { ToastrService } from 'ngx-toastr';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';
import { UserService } from 'src/app/suite/features/shared/services/user.service';
import { TeamModel, createTeamModel } from 'src/app/suite/features/shared/models/team/team.model';

@Component({
  selector: 'app-add-team-page',
  templateUrl: './add-team-page.component.html',
  styleUrls: ['./add-team-page.component.scss']
})
export class AddTeamPageComponent {
  private unsubscribe: Subject<void> = new Subject();
  iconBaseUrl = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;

  isSelected = false;

  // searchResults$: Observable<any>;
  // tenants$: Observable<any>;
  createError$: Observable<any>;
  // hasError$: Observable<any>;
  created$: Observable<any>;
  deleted$: Observable<any>;

  invokerParentId: string = '';
  userCompany: CompanyModel = new CompanyModel;

  allUsers: any;
  cachedUsers: any;

  selectedTenantUsers: any = [];
  selectedUserToAvatar: IAvatar[] = [];

  teamName = '';
  newTeamCreated = false;
  latestTeam: any = new TeamModel;

  constructor(private router: Router, private _ui: UiStateService,
    private store$: Store,
    private route: ActivatedRoute,
    private location: Location,
    private user$: UserService,
    private toastr: ToastrService,
    private actions$: Actions) {
    setTimeout(() => {
      this._ui.toggleBackdropVisibility(true);
    }, 10);

    let currentUrl = this.router.url;

    this.created$ = this.actions$.pipe(ofType(TeamActions.addTeamSuccess));
    this.deleted$ = this.actions$.pipe(ofType(TeamActions.addTeamSuccess));
    this.createError$ = this.actions$.pipe(ofType(TeamActions.addTeamFailure));
    this.initTenantUsers();

    this.store$.select(MembersActions.selectAllTeamMembers).pipe(takeUntil(this.unsubscribe))
    .subscribe({
      next: users => {
        this.allUsers = users
        this.cachedUsers = users
      }
    })

    // Refetch Selected User Avatars
    this.user$.$selectedTeamMemberAvatars.subscribe((value: IAvatar[]) => {
      this.selectedUserToAvatar = value
    });
  }

  closeDialog() {
    this.router.navigate([`/suite/pkg/project/team`], { replaceUrl: true });
  }

  inviteMembers() {
  }

  initTenantUsers() {
    this.store$.select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((comp: any) => {
        console.log(comp);
        this.userCompany = comp;
      });
  }

  searchUsers(term: string) {
    this.cachedUsers = this.allUsers;

    if (term && this.allUsers.length) {
      this.cachedUsers = this.cachedUsers.filter(
        (user: any) => 
          // return user.user.FirstName.toLowerCase().includes(term.toLowerCase()) //-- All User Endpoint
          // || user.user.LastName.toLowerCase().includes(term.toLowerCase());
          user.FirstName.toLowerCase().includes(term.toLowerCase()) || user.LastName.toLowerCase().includes(term.toLowerCase())
        )
    }

  }

  toggleSelection(user: any) {
    let selectedUserCache = [...this.selectedTenantUsers];
    let exists = selectedUserCache.filter((data: any) => data.Id == user.Id);
     console.log(exists);

    if (exists.length) {
      this.selectedTenantUsers = this.selectedTenantUsers.filter((data: any) => data.Id != user.Id)
      this.removeThisAvatar(exists[0].Id)
    }
    else {
      this.selectedTenantUsers.push(user);
      // Update Avatars 
      this.transformSelectedUserToAvatar()
    }
  }

  transformSelectedUserToAvatar() {
    if (this.selectedTenantUsers.length) {
      let avatar = this.selectedTenantUsers.map((data: any) => ({ image: '', id: data.Id, name: data?.FirstName + ' ' + data?.LastName }));

      // Remove duplicates
      let ids = new Set(avatar.map((d: IAvatar) => d.id));
      this.selectedUserToAvatar = [...avatar, ...this.selectedUserToAvatar.filter(d => !ids.has(d.id))];
    }
    else
      this.selectedUserToAvatar = [];

    console.log(this.selectedUserToAvatar);
  }

  removeThisAvatar(tenantId: string) {
    this.selectedUserToAvatar = this.selectedUserToAvatar.filter((data: any) => data.id != tenantId)
    console.log(this.selectedUserToAvatar);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next()
    this.unsubscribe.complete();
    this._ui.toggleBackdropVisibility(false);
  }

  onSubmit() {
    if (this.selectedUserToAvatar.length) {
       console.log(this.selectedUserToAvatar);
      let ids = this.selectedUserToAvatar.map((d: IAvatar) => d.id);

      let team: createTeamModel = {
        Name: this.teamName,
        TeamMemberIds: ids,
        UserId: this.userCompany.UserId
      }
      console.log(team);

      if (!this.teamName) {
         console.log('Form is invalid');
        return this.toastr.warning('Team Name is required', 'Incomplete Form');
      }

      this.store$.dispatch(TeamActions.addTeam({ team }));

      this.created$.pipe(takeUntil(this.unsubscribe)).subscribe({
        next: ({ team }) => {
           console.log(team);
          this.newTeamCreated = true;
          this.latestTeam = team;
          this.toastr.info('Team created successfully', 'Success!');
          setTimeout(() => this.store$.dispatch(TeamActions.fetchTeams({page: 1, pageSize: 10})), 100);
        }
      })

      this.createError$.pipe(takeUntil(this.unsubscribe)).subscribe({
        next: (p) => {
           console.log(p)
          this.toastr.error('Team create failed', 'Failed!');
        }
      })
      // this.closeDialog();
    } else {
      this.toastr.info('Select aleast on team member', 'First Select Team Member');
    }

    return true;
  }


  nextStep(control: string) {
    if (this.latestTeam.Id) {
      if (control === 'undo') {
        this.store$.dispatch(TeamActions.removeTeam({ id: this.latestTeam.Id }))
        this.router.navigate(['/suite/pkg/project/team'], { replaceUrl: true });
      }
      else if (control === 'view team')
        this.router.navigate(['/suite/pkg/project/team/' + this.latestTeam.Id + '/' + this.latestTeam.Name], { replaceUrl: true });

      this.deleted$.pipe(takeUntil(this.unsubscribe)).subscribe({
        next: ({ res }) => {
           console.log(res);
          this.toastr.info('', 'Undo Success!');
          setTimeout(() => this.store$.dispatch(TeamActions.fetchTeams({page: 1, pageSize: 10})), 100);

          setTimeout(() => {
            this.router.navigate(['/suite/pkg/project/team'], { replaceUrl: true });
          }, 1000);
        }
      })
    }

  }

}
