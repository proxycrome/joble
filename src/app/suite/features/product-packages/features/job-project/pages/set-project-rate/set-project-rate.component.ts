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
import * as ProjectActions from '@store/project.store';
// NGRX
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { Location } from '@angular/common';
import { CompanyModel } from 'src/app/suite/features/shared/models/company/company.model';
import { ToastrService } from 'ngx-toastr';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';
import { ProjectService } from 'src/app/suite/features/shared/services/project.service';

@Component({
  selector: 'app-set-project-rate',
  templateUrl: './set-project-rate.component.html',
  styleUrls: ['./set-project-rate.component.scss']
})
export class SetProjectRateComponent {
  private unsubscribe: Subject<void> = new Subject();
  iconBaseUrl = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;

  isSelected = false;

  searchResults$: Observable<any>;
  tenants$: Observable<any>;
  hasError$: Observable<any>;

  invokerParentId: string = '';
  userCompany: CompanyModel =  new CompanyModel;

  allUsers: any;
  cachedUsers: any;

  selectedTenantUsers: any = [];
  selectedUserToAvatar: IAvatar[] = [];

  currencyType = '';
  amount = 0;
  isBillable = true;
  billableInterval = '';
  currentUser: any = {};
  selectedProject: any;

  

  constructor(private router: Router, private _ui: UiStateService,
    private store$: Store,
    private route: ActivatedRoute,
    private location: Location,
    private toastr: ToastrService,
    private project$: ProjectService,
    private actions$: Actions) {
    setTimeout(() => {
      this._ui.toggleBackdropVisibility(true);
    }, 10);
    this.route.parent?.params.subscribe(params => this.invokerParentId = params['projectId']);

    this.store$.select(ProjectActions.selectProjectById(this.invokerParentId))
    .pipe(takeUntil(this.unsubscribe))
    .subscribe((result: any) => this.selectedProject = result)    
     // this.searchResults$ = this.actions$.pipe(ofType(UserActions.userSearchResults)); //-- All User Endpoint
     this.searchResults$ = this.actions$.pipe(ofType(ProjectActions.getProjectMembers));

     this.initTenantUsers();

     // this.tenants$ = this.actions$.pipe(ofType(UserActions.getTenantUsersSuccess)); //-- All User Endpoint
     this.tenants$ = this.actions$.pipe(ofType(ProjectActions.getProjectMembersSuccess));
     this.hasError$ = this.actions$.pipe(ofType(ProjectActions.getProjectMembersFailure));

    this.tenants$.subscribe({
      next: (res: any) => {
         console.log(res);
         console.log(this.selectedProject)
        // this.allUsers = res.result.items.slice(0, 4);; //-- All User Endpoint
        this.allUsers = res.data;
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
  }

  closeDialog() {
    this.router.navigate([`/suite/pkg/project/project-dashboard/${this.invokerParentId}`], { replaceUrl: true });
  }


  initTenantUsers() {
    this.store$.select(AuthActions.selectCurrentUserCompany)
    .pipe(takeUntil(this.unsubscribe))
    .subscribe((comp: any) => {
       console.log(comp);
      this.userCompany = comp;

      this.currentUser = this.userCompany['user'];
      let tenantId: string = this.userCompany.tenant.Id;

      if (tenantId)
          this.store$.dispatch(ProjectActions.getProjectMembers({projectId: this.invokerParentId}));
          // this.store$.dispatch(UserActions.getTenantUsers({ tenantId })); //-- All User Endpoint
    });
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
          || user.LastName.toLowerCase().includes(term.toLowerCase());
        })
    }

  }

  toggleSelection(user: any ) {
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

     console.log( this.selectedUserToAvatar);
  }

  removeThisAvatar(tenantId: string) {
    this.selectedUserToAvatar = this.selectedUserToAvatar.filter((data: any) => data.id != tenantId)
     console.log( this.selectedUserToAvatar);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next()
    this.unsubscribe.complete();
    this._ui.toggleBackdropVisibility(false);
  }

  onSubmit() {
    if (this.selectedUserToAvatar.length) {

      let rateData = {
        CurrencySymbol: this.currencyType,
        AmountPerHour: this.amount,
        ProjectId: this.invokerParentId,
        UserIds: this.selectedTenantUsers.length ? this.selectedTenantUsers.map((ts: any) => ts.Id) : []
      }

       console.log(rateData);

      this.store$.dispatch(ProjectActions.setProjectRate({ rateData }));

      this.actions$.pipe(ofType(ProjectActions.setProjectRateSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.toastr.info('Project rate set successfully', '');

        this.closeDialog()
      })

      this.actions$.pipe(ofType(ProjectActions.setProjectRateFailure))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(({err}) => {
         console.log(err)
        this.toastr.error(err.error.ResponseMessage, 'Failed to set value');
      })


    } else {
      this.toastr.info('Select aleast on team member', 'First Select Team Member');
    }
  }
}
