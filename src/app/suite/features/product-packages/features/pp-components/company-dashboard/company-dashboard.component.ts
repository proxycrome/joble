// Angular
import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
// NGRX
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import * as ProjectActions from '@store/project.store';
import * as TodoActions from '@store/todo.store';
import { selectCurrentUserCompany } from '@store/auth.store';
import { pipe, Subscription, takeUntil } from 'rxjs';
import * as TeamMembersActions from '@store/team-member.store';
// RXJS
import { Observable } from 'rxjs/internal/Observable';
import { Subject } from 'rxjs/internal/Subject';
import { environment } from 'src/environments/environments';
import * as moment from 'moment';
// Services
import { ToastrService } from 'ngx-toastr';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
// Model
import { TodoModel } from 'src/app/suite/features/shared/models/project/todo.model';
import { ProjectModel } from 'src/app/suite/features/shared/models/project/project.model';
import { QueryResultsModel } from 'src/app/suite/features/shared/models/base/query-results.modet';
import { CompanyModel } from 'src/app/suite/features/shared/models/company/company.model';
import { ProjectService } from 'src/app/suite/features/shared/services/project.service';
import { PermissionLists } from 'src/app/suite/features/shared/models/permissions.enum';
import { PermissionsService } from 'src/app/suite/features/shared/services/permissions.service';
import { ConfirmationModal } from 'src/app/suite/features/shared/modals/confirmation-modal/confirmation-modal.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { TourService } from 'ngx-ui-tour-md-menu';
import { TourStartComponent } from '../tour-start/tour-start.component';
import { CookieService } from 'ngx-cookie-service';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';
import { CreateProjectComponent } from 'src/app/suite/features/shared/components/create-project/create-project.component';
import { DateRange } from '@angular/material/datepicker';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';

type RecentProject = {
  id: string,
  name: string,
  perCompletion: number,
  totalTodos: number,
  endDate: Date,
  status: string
  members: Array<any>
}
@Component({
  selector: 'company-dashboard',
  templateUrl: './company-dashboard.component.html',
  styleUrls: ['./company-dashboard.component.scss']
})
export class CompanyDashboardComponent implements OnDestroy {
  private unsubscribe: Subject<void> = new Subject();

  userCompany: CompanyModel | any = new CompanyModel;
  iconBaseUrl = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;

  subscriptions: Subscription = new Subscription();

  graphProject = '';
  graphDateRange = '';

  projects: ProjectModel[] = [];
  selectProjects: any[] = [];
  mostRecentProject: RecentProject = {
    id: '',
    name: '',
    perCompletion: 0,
    totalTodos: 0,
    endDate: new Date,
    status: 'Active',
    members: []
  }

  isPaused = false;

  activeTodo: TodoModel = new TodoModel;
  activeTodoProject: ProjectModel = new ProjectModel;

  graphData = {
    InProgress: {
      January: 0,
      February: 0,
      March: 0,
      April: 0,
      May: 0,
      June: 0,
      July: 0,
      August: 0,
      September: 0,
      October: 0,
      November: 0,
      December: 0
    },
    Completed: {
      January: 0,
      February: 0,
      March: 0,
      April: 0,
      May: 0,
      June: 0,
      July: 0,
      August: 0,
      September: 0,
      October: 0,
      November: 0,
      December: 0
    },
    OverDue: {
      January: 0,
      February: 0,
      March: 0,
      April: 0,
      May: 0,
      June: 0,
      July: 0,
      August: 0,
      September: 0,
      October: 0,
      November: 0,
      December: 0
    }
  }

  permissions = PermissionLists
  userList: any[] = [];
  filterUsers: any = [];
  isRightOpen: boolean = false;
  
  constructor(
    private store$: Store,
    private actions: Actions,
    private todo$: TodoService,
    private permission$: PermissionsService,
    private router: Router,
    private dialog: MatDialog,
    private tour$: TourService,
    private _ui: UiStateService,
    private cookieService: CookieService,
    private toastr: ToastrService) {

    this._ui.$rightSidebar.subscribe((e) => this.isRightOpen = e)

    this.store$.select(selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(comp => { this.userCompany = comp });
    this.store$.select(TeamMembersActions.selectAllTeamMembers).subscribe((users => { this.userList = users; users.map((a: any) => this.filterUsers.push({ value: a.Id, name: a.FirstName + ' ' + a.LastName })) }))

    this.fetchProjectsFromStore();

    let todoExist = localStorage.getItem('activeTodo');
    if (todoExist) {
      this.activeTodo = JSON.parse(todoExist);

      // Run Once on Reload of Component
      // this.playTimer(this.activeTodo);

      // Listen For Updates
      this.store$.select(TodoActions.selectTodoById(this.activeTodo.Id)).subscribe((todo) => {
        if (todo) {
          this.activeTodo = todo;
        }
      });
      this.store$.select(ProjectActions.selectProjectById(this.activeTodo.ProjectMgmt_ProjectId)).subscribe((project) => {
        if (project) {
          this.activeTodoProject = project;
        }
      });
    }

    this.todo$.$pauseTimer.subscribe({ next: (val) => { this.isPaused = val } });

    this.todo$._abortTodo.subscribe({ next: (abort) => { if (abort) this.activeTodo = new TodoModel } })
  }

  ngOnInit(): void {
    this.fetchProjectsFromStore();
  }

  tourStart() {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.maxHeight = '90vh';
    dialogConfig.maxWidth = '100%';
    dialogConfig.position = { top: '15%', right: '75%' };
    dialogConfig.hasBackdrop = true;
    dialogConfig.panelClass = 'custom-popup-child';
    dialogConfig.disableClose = true;

    this.dialog.open(TourStartComponent, dialogConfig)
      .afterClosed().subscribe((el) => {
        if (el) {
          this.tour$.start()
        }
      })
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();

    this.subscriptions.unsubscribe()
  }

  timeDiff(date: Date) {
    var given = moment(date, "YYYY-MM-DD");
    var current = moment().startOf('day');

    //Difference in number of days
    let daysLeft = Math.round(moment.duration(given.diff(current)).asDays());

    if (daysLeft == 1) return "1 day left";
    else if (daysLeft == 0) return "Today left"
    else if (daysLeft < 0) return "Overdue"
    return `${daysLeft} days left`;
  }

  onDelete(projectId: string) {
    // let choice = confirm("Are you sure you want to delete this project?")
    this.confirmationDialog("Are you sure you want to delete this project?", 'delete', projectId)
    this.subscriptions.add(
      this.actions.pipe(ofType(ProjectActions.removeProjectSuccess))
        .subscribe(data => { this.toastr.info('', data.message) }))

    this.subscriptions.add(
      this.actions.pipe(ofType(ProjectActions.removeProjectFailure))
        .subscribe(data => { this.toastr.error('', 'Failed to delete!') }))
  }

  confirmationDialog(question: string, key: string, projectId: string): void {
    const dialogRef = this.dialog.open(ConfirmationModal, {
      data: { question: question, key: key }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (result.key == 'delete') {
          this.subscriptions.add(
            this.store$.dispatch(ProjectActions.removeProject({ id: projectId })));
        }
      }
    })
  }

  onEdit(projectId: string) {
    if (projectId)
      this.router.navigate([`/suite/pkg/project/edit-project/${projectId}`])
  }

  fetchProjectsFromStore() {
    this.store$.select(ProjectActions.selectAllProjects)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(res => {
        if (res) {
          console.log(res, 'fetch projects from store !!!')
          let data = res.filter(r => r !== undefined)
          // this.projects = data.reverse().slice(0, 5);
          let projs = data.slice(0, 5);

          this.projects = projs.map((proj: ProjectModel) => {
            if (this.userList.length) {
              let user = this.userList.find(e => proj.CreatedBy === e.Id);
              let members: any = [];

              if (Array.isArray(proj.projectMgmt_ProjectUsers)) {
                proj.projectMgmt_ProjectUsers.forEach((k: any) => {
                  let ur = this.userList.find(e => k.UserId === e.Id);
                  if (ur) {
                    members.push({ name: ur.FirstName + " " + ur.LastName, id: ur.Id });
                  } else {
                    members.push({ name: 'NA', id: 'null' });
                  }
                });
              }

              if (user) {
                return { ...proj, Creator: user, members: members };
              } else {
                return proj;
              }
            } else {
              return proj;
            }
          });

          console.log(this.projects);
          // this.selectProjects.push({name: 'All Projects', value: ''})

          this.selectProjects = data.map(proj => ({ name: proj.Name, value: proj.Id }));

          // Update Most Recent Project
          if (this.projects[0]['Id']) {
            this.mostRecentProject.id = this.projects[0].Id;
            this.mostRecentProject.name = this.projects[0].Name;
            this.mostRecentProject.endDate = this.projects[0].EndDate;
            this.mostRecentProject.status = this.projects[0].Status;
            this.mostRecentProject.members = []
          }

          // Load Graph;
          if (this.selectProjects[0]['name'])
            this.fetchProjectDashboardData(this.selectProjects[0]['value'])

        }
      });

  }

  changeGraphData(option: any) {
    if (option['name'])
      this.fetchProjectDashboardData(option.value)
  }

  fetchProjectDashboardData(projectId: string) {
    this.store$.dispatch(ProjectActions.fetchProjectDashboardData({ projectId }));

    this.subscriptions.add(
      this.actions.pipe(ofType(ProjectActions.fetchProjectDashboardDataSuccess))
        .subscribe(({ result }) => {
          if (result && result['LastProjectDetails']) {
            let lastProj = result['LastProjectDetails']
            // Update Most Recent Project
            if (lastProj['PercentageCompleted'])
              this.mostRecentProject.perCompletion = lastProj['PercentageCompleted'] || 0;

            if (lastProj['Project']) {
              this.mostRecentProject.totalTodos = (lastProj['Project']['Todos'] || []).length;
              this.mostRecentProject.id = lastProj['Project']['Id'];
              this.mostRecentProject.name = lastProj['Project']['Name'];
              this.mostRecentProject.endDate = lastProj['Project']['EndDate'];
              this.mostRecentProject.status = lastProj['Project']['ProjectStatus'];
              this.mostRecentProject.members = lastProj['ProjectMembers'].map((mem: any) => {
                let ava: IAvatar = {
                  id: mem.Id,
                  image: mem.ProfileUrl,
                  name: `${mem.FirstName} ${mem.LastName}`,
                }
                return ava
              })
            }
          }

          console.log(this.mostRecentProject);
          

          if (result && result['ProjectAnalyticsData']) {
            this.graphData = result['ProjectAnalyticsData'];
          }

        }))

    this.subscriptions.add(
      this.actions.pipe(ofType(ProjectActions.fetchProjectDashboardDataFailure))
        .subscribe(({ err }) => { this.toastr.error(err.error.Message || err.error.ResponseMessage, 'Dashboard Analytics') }))
  }

  pauseTimer() {
    // Pause Sound 
    this.todo$.playNotifSound('Notification_8.wav');
    // Pause todo
    this.todo$.pauseTimer();
  }

  playTimer(todo: TodoModel) {
    this.todo$.playTimer(todo);
  }

  checkPerm(perm: string) {
    return this.permission$.isPermitted(perm)
  }

  openCreateProject() {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.hasBackdrop = true;
    dialogConfig.panelClass = 'custom-popup-child';
    dialogConfig.disableClose = true;

    this.dialog.open(CreateProjectComponent, dialogConfig)
  }
}
