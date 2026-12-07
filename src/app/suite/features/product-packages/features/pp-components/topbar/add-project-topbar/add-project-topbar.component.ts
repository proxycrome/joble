import { ActivatedRoute, Router, Params } from '@angular/router';
import { SprintModel } from 'src/app/suite/features/shared/models/project/sprint.model';
import { ProjectModel } from 'src/app/suite/features/shared/models/project/project.model';
import { Component, OnDestroy, OnInit, ChangeDetectorRef, Inject, NgZone } from '@angular/core';
import { menuConstants } from 'src/app/suite/features/shared/models/menu/menu.enum';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { environment } from 'src/environments/environments';
// RXJS
import { Observable, Subject, Subscription, takeUntil } from 'rxjs';

// NGRX
import * as authActions from '@store/auth.store';
import * as projectActions from '@store/project.store';
import * as sprintActions from '@store/sprint.store';
import * as notificationActions from '@store/notification';
import { Store, select } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { GenericModalContainer } from 'src/app/suite/features/shared/modals/generic-modal-container/generic-modal-container.component';
import { MatDialog } from '@angular/material/dialog';
import { NotificationState } from '@store/notification';
import { packageStructure } from 'src/app/suite/features/shared/components/app-tray-two/app-tray-two.component';
import { DOCUMENT } from '@angular/common';
import { ITenantUser, PersistUserService } from 'src/app/suite/features/shared/services/persist-user.service';
import { BaseUrlService } from 'src/app/suite/features/shared/services/base-url.service';
import { PermissionsService } from 'src/app/suite/features/shared/services/permissions.service';
import { PermissionLists } from 'src/app/suite/features/shared/models/permissions.enum';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'add-project-topbar',
  templateUrl: './add-project-topbar.component.html',
  styleUrls: ['./add-project-topbar.component.scss']
})
export class AddProjectTopbarComponent implements OnInit {
  subscriptions: Subscription = new Subscription();

  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl: string = environment.assetsImagesBaseUrl;


  topBar_hasBorder = false;

  private unsubscribe: Subject<void> = new Subject();

  projects: ProjectModel[] = [];
  sprints: SprintModel[] = [];
  teams = [];

  searchTerm = '';
  searchResult$: Observable<any>;
  permissions = PermissionLists

  constructor(
    private cdr: ChangeDetectorRef,
    private store$: Store, 
    private router: Router, 
    private route: ActivatedRoute,
    private dialog: MatDialog,
    private ngZone: NgZone,
    private permission$: PermissionsService,
    private base$: BaseUrlService,
    private persistUser$: PersistUserService,
    private toastr: ToastrService,
    @Inject(DOCUMENT) private document: Document,
    private notifyStoreSlice$: Store<NotificationState>,
    private actions: Actions) {

    this.store$.select(projectActions.selectAllProjects)
    // .pipe(takeUntil(this.unsubscribe)).subscribe(projects => {
    //    console.log('hot!!',projects)
    //   this.projects = projects;
    // });
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(projects => this.projects = projects.filter(project => project != undefined));

    this.store$.select(sprintActions.selectAllSprints)
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(sprints => this.sprints = sprints.filter(sprint => sprint != undefined));

    this.searchResult$ = this.actions.pipe(ofType(projectActions.globalSearchResults));
  }

  ngOnInit() {
    // this.notifications$ = this.notifyStoreSlice$.pipe(select(state => state.notifications));
  }

  goToAdd(evt: any) {
    if(!this.checkPerm(this.permissions.PROJECTS)){
      this.toastr.error('You do not have access to add project')
      return
    }

    if (evt.from == 'Recent Projects')
      this.router.navigate(['/suite/pkg/project/company-dashboard/add-project'])
  }

  goToViewAll(evt: any) {
    if (evt.from == 'My Team')
      this.router.navigate(['/suite/pkg/project/team/members'])
  }

  inviteTeamMember(evt: any) {
    if (evt.from == 'My Team')
      this.router.navigate(['/suite/pkg/project/team/members/invite'])
  }

  goToDetails(evt: any) {
     console.log(evt)
     console.log(this.sprints)
    if (evt.from == 'Recent Projects' && evt.data?.Id) {
      this.router.navigate(['/suite/pkg/project/project-dashboard/'+ evt.data.Id])
    }
    else if (evt.from == 'Recent Sprints' && evt.data?.Id)
      this.router.navigate(['/suite/pkg/project/sprint/'+ evt.data.Id])
  }

  goToReport(tab: string) {
    this.router.navigate(['/suite/pkg/project/report/all'], {
      relativeTo: this.route,
      queryParams: { tabs: tab },
      queryParamsHandling: 'merge' // Preserve existing query params
    })
  }

  searchResult:any = []
  globalSearch(term: string) {
       console.log(term);
      this.searchTerm = term;

      if (term) {
        this.store$.dispatch(projectActions.globalSearch({ searchTerm: term }));
      } else {

      }
      
      this.searchResult$.subscribe(({ result }) => {
         console.log(result);
        this.searchResult = result;        
      })
  }

  resetSearch() {
    this.searchResult = [];
    this.searchTerm = '';
  }

  searchNavigator(to: string, id: string) {
    if (to === 'Projects' && id) {
      this.router.navigate(['/suite/pkg/project/project-dashboard/'+ id])
    }
    else if ((to === 'Sprints' || to === 'Todos') && id)
      this.router.navigate(['/suite/pkg/project/sprint/'+ id])
    // else if (to === 'Todos' && id)
    //   this.router.navigate(['/suite/pkg/project/sprint/'+ id])
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this.subscriptions.unsubscribe();
  }

  checkPerm(perm: string){
    return this.permission$.isPermitted(perm)
  }
}
