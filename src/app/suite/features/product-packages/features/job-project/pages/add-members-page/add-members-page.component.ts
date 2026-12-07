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
import * as TeamActions from '@store/team.store';
import * as TeamMemberActions from '@store/team-member.store';
// NGRX
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { Location } from '@angular/common';
import { CompanyModel } from 'src/app/suite/features/shared/models/company/company.model';
import { ToastrService } from 'ngx-toastr';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';
import { UserService } from 'src/app/suite/features/shared/services/user.service';
@Component({
  selector: 'app-add-members-page',
  templateUrl: './add-members-page.component.html',
  styleUrls: ['./add-members-page.component.scss']
})
export class AddMembersPageComponent {
  private unsubscribe: Subject<void> = new Subject();
  iconBaseUrl = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;

  isSelected = false;

  invokerParentId: string = '';
  userCompany: CompanyModel = new CompanyModel;

  allUsers: any = [];
  cachedUsers: any = [];

  selectedTenantUsers: any = [];
  selectedUserToAvatar: IAvatar[] = [];

  selectedTeams: any = [];
  selectedTeamsAvatar: IAvatar[] = [];

  invokedBy = '';
  teams: any = [];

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

    if (currentUrl.includes('add-todo')) {
      if (currentUrl.split('/')[currentUrl.length - 1] == 'add-todo') {
        this.invokedBy = 'add-todo';
        this.invokerParentId = ''
      } else {
        this.invokedBy = 'add-todo';
        this.route.parent?.params.subscribe(params => this.invokerParentId = params['sprintId']);
      }
    }
    else if (currentUrl.includes('edit-todo')) {
      this.invokedBy = 'edit-todo'
      this.route.parent?.params.subscribe(params => this.invokerParentId = params['todoId']);
    }
    else if (currentUrl.includes('add-sprint')) {
      this.invokedBy = 'add-sprint'
      this.route.parent?.params.subscribe(params => this.invokerParentId = params['projectId']);
    }
    else if (currentUrl.includes('project-dashboard')) {
      this.invokedBy = 'project-dashboard'
      this.route.parent?.params.subscribe(params => this.invokerParentId = params['projectId']);
    }

    if (currentUrl.includes('add-teams')) {
      this.store$.dispatch(TeamActions.fetchTeams({page: 1, pageSize: 10}));

      this.actions$.pipe(ofType(TeamActions.fetchTeamsSuccess))
        .subscribe(({ result }) => {
          if (result.length) {
            let res = Object.assign([], result)
            this.teams = res.reverse();
          }
        });
    } else {
      this.initTenantUsers();
      this.store$.select(TeamMemberActions.selectAllTeamMembers).pipe(takeUntil(this.unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.allUsers = res;
          this.cachedUsers = this.allUsers;
        }
      });

      // Refetch Selected User Avatars
      this.user$.$selectedTeamMemberAvatars.subscribe((value: IAvatar[]) => {
        console.log(value);
        this.selectedUserToAvatar = value
      });
    }
  }

  closeDialog() {
     console.log(this.invokedBy);

    if (this.invokedBy === 'add-todo')
      this.router.navigate([`/suite/pkg/project/add-todo/${this.invokerParentId}`], { replaceUrl: true });

    if (this.invokedBy === 'edit-todo')
      this.router.navigate([`/suite/pkg/project/edit-todo/${this.invokerParentId}`], { replaceUrl: true });

    else if (this.invokedBy === 'add-sprint')
      this.router.navigate([`/suite/pkg/project/add-sprint/${this.invokerParentId}`], { replaceUrl: true });

    else if (this.invokedBy === 'project-dashboard')
      this.router.navigate([`/suite/pkg/project/project-dashboard/${this.invokerParentId}`], { replaceUrl: true });
  }

  inviteMembers() {
     console.log(this.invokerParentId)
    if (this.invokerParentId) {
      if (this.invokedBy === 'add-todo')
        this.router.navigate([`/suite/pkg/project/add-todo/${this.invokerParentId}/invite-members`], { replaceUrl: true });

      if (this.invokedBy === 'edit-todo')
        this.router.navigate([`/suite/pkg/project/edit-todo/${this.invokerParentId}/invite-members`], { replaceUrl: true });

      else if (this.invokedBy === 'add-sprint')
        this.router.navigate([`/suite/pkg/project/add-sprint/${this.invokerParentId}/invite-members`], { replaceUrl: true });

      else if (this.invokedBy === 'project-dashboard')
        this.router.navigate([`/suite/pkg/project/project-dashboard/${this.invokerParentId}/invite-members`], { replaceUrl: true });
    }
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
     console.log(term);
    this.cachedUsers = this.allUsers;

    if (term && this.allUsers.length) {
      this.cachedUsers = this.cachedUsers.filter(
        (user: any) => {
          console.log(user);
          return user.FirstName.toLowerCase().includes(term.toLowerCase())
            || user.LastName.toLowerCase().includes(term.toLowerCase())
            || user.Email.toLowerCase().includes(term.toLowerCase());
        })
    }

  }

  // toggleSelection(user: any ) {
  //    console.log(user);

  //   if (this.selectedTenantUsers.includes(user))
  //     this.selectedTenantUsers = this.selectedTenantUsers.filter((data: any) => data.UserId != user.UserId)
  //   else
  //     this.selectedTenantUsers.push(user);

  //   // Update Avatars
  //   this.transformSelectedUserToAvatar()
  // }

  // transformSelectedUserToAvatar() {
  //   if (this.selectedTenantUsers.length) {
  //     let avatar = this.selectedTenantUsers.map((data: any) => ({ image: '', id: data.UserId }));

  //     // Remove duplicates
  //     let ids = new Set(avatar.map((d: IAvatar) => d.id));
  //     this.selectedUserToAvatar = [...avatar, ...this.selectedUserToAvatar.filter(d => !ids.has(d.id))];
  //   }
  //   else
  //     this.selectedUserToAvatar = [];
  // }

  toggleteam(team: any) {
    let selectedUserCache = [...this.selectedTeams];
    let exists = selectedUserCache.filter((data: any) => data.Team.Id == team.Team.Id);

    if (exists.length) {
      this.selectedTeams = this.selectedTeams.filter((data: any) => data.Team.Id != team.Team.Id)
      this.removeThisAvatarTeams(exists[0].Team.Id)
    }
    else {
      this.selectedTeams.push(team);
      // Update Avatars
      this.transformSelectedUserToAvatarTeams()
    }
  }

  toggleSelection(user: any) {
    let selectedUserCache = [...this.selectedTenantUsers];
    let exists = selectedUserCache.filter((data: any) => data.Id == user.Id);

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
  }

  transformSelectedUserToAvatarTeams() {
    if (this.selectedTeams.length) {
      let avatar = this.selectedTeams.map((data: any) => ({ image: '', id: data.Team.Id, name: data?.Team.Name }));

      // Remove duplicates
      let ids = new Set(avatar.map((d: IAvatar) => d.id));
      this.selectedTeamsAvatar = [...avatar, ...this.selectedTeamsAvatar.filter(d => !ids.has(d.id))];
    }
    else
      this.selectedTeamsAvatar = [];
  }

  removeThisAvatar(tenantId: string) {
    this.selectedUserToAvatar = this.selectedUserToAvatar.filter((data: any) => data.id != tenantId)
  }

  removeThisAvatarTeams(tenantId: string) {
    this.selectedTeamsAvatar = this.selectedTeamsAvatar.filter((data: any) => data.id != tenantId)
  }

  ngOnDestroy(): void {
    this.unsubscribe.next()
    this.unsubscribe.complete();
    this._ui.toggleBackdropVisibility(false);
  }

  onSubmit() {
     console.log(this.invokedBy);

    if (this.selectedUserToAvatar.length || this.selectedTeamsAvatar.length) {
      if (this.teams.length) {
        this.user$.updateSelectedTeamAvatars(this.selectedTeamsAvatar);
      } else this.user$.updateSelectedTeamMemberAvatars(this.selectedUserToAvatar);

      if (this.invokedBy === 'add-todo') {
        this.toastr.info('Team Members added', 'Added to To-do');
        this.closeDialog();
      }
      else if (this.invokedBy === 'edit-todo') {
        this.toastr.info('Team Members added', 'Added to To-do');
        this.closeDialog();
      }
      else if (this.invokedBy === 'add-sprint') {
        this.toastr.info('Team Members added', 'Added to Sprint');
        this.closeDialog();
      }
      else if (this.invokedBy === 'project-dashboard') {
        this.closeDialog()
      }

    } else {
      this.toastr.info('Select at least one team member or team', 'First Select Team Member or Team');
    }
  }
}
