import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { environment } from 'src/environments/environments';
// NGRX
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import * as ProjectActions from '@store/project.store';
import * as TeamMembersActions from '@store/team-member.store';
import { ProjectModel } from 'src/app/suite/features/shared/models/project/project.model';
// RXJS
import { Observable, pipe, Subject, Subscription, takeUntil } from 'rxjs';
import { QueryParamsModel } from 'src/app/suite/features/shared/models/base/query-param.model';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { ToastrService } from 'ngx-toastr';
import { ConfirmationModal } from 'src/app/suite/features/shared/modals/confirmation-modal/confirmation-modal.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { PermissionLists } from 'src/app/suite/features/shared/models/permissions.enum';
import { PermissionsService } from 'src/app/suite/features/shared/services/permissions.service';
import * as moment from 'moment';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';
import { CreateProjectComponent } from 'src/app/suite/features/shared/components/create-project/create-project.component';

@Component({
  selector: 'app-all-projects-page',
  templateUrl: './all-projects-page.component.html',
  styleUrls: ['./all-projects-page.component.scss']
})
export class AllProjectsPageComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;
  subscriptions: Subscription = new Subscription();

  private unsubscribe: Subject<void> = new Subject();
  projects: ProjectModel[] = [];

  sortBy: any = '';

  isLoading = false;
  message401 = '';
  projectsFilter: any = [];
  permissions = PermissionLists
  pageLoading: boolean = true;
  filterType: string = '';
  userList: TeamMemberModel[] = [];
  filterUsers: any = [];
  colors: any = ['#BC48D9', '#86C6A2', '#80C5FE', '#FBCA90']
  constructor(private store$: Store,
    private router: Router,
    private location: Location,
    private notifier: NotifierService,
    private toastr: ToastrService,
    private permission$: PermissionsService,
    private dialog: MatDialog,
    private actions: Actions) {
    this.store$.select(ProjectActions.selectAllProjects)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(res => {
        if (res) {
          let data = res.filter(r => r != undefined)
          let dat = data
          this.projects = dat.map((proj: ProjectModel) => {
            if (this.userList.length) {
              console.log('i got here line 64!!!!')
              let user = this.userList.find(e => proj.CreatedBy == e.Id)
              if (user) return { ...proj, Creator: user }
              else return proj
            } else return proj
          })
          // this.projects = data.reverse().slice(0, 9);
          // this.projects = data;sz
        }
      });

    this.store$.select(ProjectActions.selectTotalCount).subscribe((count: number) => {
      this.totalResults = count;
    });

    this.store$.select(TeamMembersActions.selectAllTeamMembers).subscribe((users => { this.userList = users; users.map((a: any) => this.filterUsers.push({ value: a.Id, name: a.FirstName + ' ' + a.LastName })) }))

    this.actions.pipe(ofType(ProjectActions.fetchProjectsSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(data => {
        this.projects = []
        this.pageLoading = false
        let dat = data.result.items
        this.projects = dat.map((proj) => {
          if (this.userList.length) {
            let user = this.userList.find(e => proj.CreatedBy == e.Id)
            return { ...proj, Creator: user }
          }
        })
        console.log(this.projects, 'i am all projects success')
        this.projectsFilter = this.projects

        //this.pageNumber = data.result.pageNumber;
        //this.pageSize = data.result.pageSize;
        //this.totalResults = data.result.totalCount;
      });

    this.actions.pipe(ofType(ProjectActions.fetchProjectsFailure))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(({ err }) => {
        this.pageLoading = false
        this.toastr.info(err.error.Message, '');

        if (err.status === 401)
          this.message401 = err.error.Message;
      });

    this.notifier.$isLoading.pipe(takeUntil(this.unsubscribe)).subscribe(loading => this.isLoading = loading)
  }

  ngOnInit(): void {
    this.filterUsers.unshift({ value: '', name: 'All Clients' })
    if (this.checkPerm(this.permissions.ALL_PROJECTS)) {
      this.getProjects('All Projects')
    }else{
      this.getProjects('Personal')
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

  totalResults = 20;
  pageNumber = 1;
  pageSize = 5;

  updatePageNumber(pageNo: number) {
    this.pageNumber = pageNo;
    this.fetchProjectsAgain();
  }

  updatePageSize(size: number) {
    //this.pageSize = size;
    this.fetchProjectsAgain();
  }

  fetchProjectsAgain() {
    this.pageLoading = true
    this.message401 = '';

    let query: QueryParamsModel = {
      pageNumber: this.pageNumber,
      pageSize: this.pageSize,
      sortField: ''
    }
    this.subscriptions.add(
      this.store$.dispatch(ProjectActions.fetchProjects({ page: query })))
  }

  onDelete(projectId: string) {
    let choice = "Are you sure you want to delete this project?"
    const dialogRef = this.dialog.open(ConfirmationModal, {
      data: { question: choice, key: 'Delete' }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result)
        this.subscriptions.add(
          this.store$.dispatch(ProjectActions.removeProject({ id: projectId })));

      this.subscriptions.add(
        this.actions.pipe(ofType(ProjectActions.removeProjectSuccess))
          .subscribe(data => { this.toastr.info('', data.message) }))

      this.subscriptions.add(
        this.actions.pipe(ofType(ProjectActions.removeProjectFailure))
          .subscribe(data => { this.toastr.error('', 'Failed to delete!') }))
    })
  }

  filter(opt: string) {
    if (opt == 'All Entries') {
      this.projects = this.projectsFilter
      return
    }
    this.projects = this.projectsFilter.filter((pro: any) => {
      return pro.Status == opt
    })
  }

  getProjects(opt: string) {
    console.log('i got here!! get proj')
    this.pageLoading = true
    this.filterType = opt

    let query: QueryParamsModel = {
      pageNumber: 1,
      pageSize: this.pageSize,
      sortField: '',
      app: 'joble',
    }

    if (opt == 'All Projects') {
      this.store$.dispatch(ProjectActions.fetchAllProjects({ page: query }))
    } else {
      this.store$.dispatch(ProjectActions.fetchProjects({ page: query }))
    }
  }

  filterByUsers(user: string) {
    if (user) this.projects = this.projectsFilter.filter((u: any) => user == u.CreatedBy)
    else this.projects = this.projectsFilter
  }

  onEdit(projectId: string) {
    if (projectId)
      this.router.navigate([`/suite/pkg/project/edit-project/${projectId}`])
  }

  openProject() {
    //this.router.navigate(['/suite/pkg/project/company-dashboard/add-project'])
    let dialogConfig = new MatDialogConfig();
    dialogConfig.hasBackdrop = true;
    dialogConfig.panelClass = 'custom-popup-child';
    dialogConfig.disableClose = true;

    this.dialog.open(CreateProjectComponent, dialogConfig)
  }

  checkPerm(perm: string) {
    return this.permission$.isPermitted(perm)
  }

  filterbyDate(date: any) {
    if (date) {
      let query: QueryParamsModel = {
        pageNumber: 1,
        pageSize: this.pageSize,
        sortField: '',
        startDate: moment(date[0]).toISOString(),
        endDate: moment(date[1]).toISOString(),
        app: 'joble'
      }

      if (this.filterType == 'All Projects') {
        this.store$.dispatch(ProjectActions.fetchAllProjects({ page: query }))
      } else {
        this.store$.dispatch(ProjectActions.fetchProjects({ page: query }))
      }
    }
  }
}