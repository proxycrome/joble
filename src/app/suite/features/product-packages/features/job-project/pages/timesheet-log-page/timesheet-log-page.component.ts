import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subscription, Subject, takeUntil } from 'rxjs';
import { ProjectModel } from 'src/app/suite/features/shared/models/project/project.model';
import { environment } from 'src/environments/environments';
import { selectCurrentUser, selectCurrentUserCompany } from '@store/auth.store/auth.selectors';

import * as projectActions from '@store/project.store';
import * as timesheetActions from '@store/timesheet.store';
import * as TeamActions from '@store/team.store/team.actions';
import * as UserActions from '@store/user.store';
import * as TodoActions from '@store/todo.store';
import * as AuthActions from '@store/auth.store';
import { TimesheetService } from 'src/app/suite/features/shared/services/timesheet.service';
import { QueryParamsModel } from 'src/app/suite/features/shared/models/base/query-param.model';
import { Actions, ofType } from '@ngrx/effects';
import { TimeSheet } from 'src/app/suite/features/shared/models/project/timesheet.model';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { ConfirmationModal } from 'src/app/suite/features/shared/modals/confirmation-modal/confirmation-modal.component';
import { NewTodoComponent } from '../new-todo/new-todo.component';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';

export interface ITimeSheet {
  ProjectDetails: [],
  TodoList: any,
  TeamMembers: []
}

type Pagination = {
  PageNumber: number;
  PageSize: number;
  TotalSize: number;
}
@Component({
  selector: 'app-timesheet-log-page',
  templateUrl: './timesheet-log-page.component.html',
  styleUrls: ['./timesheet-log-page.component.scss']
})
export class TimesheetLogPageComponent {
  subscriptions: Subscription = new Subscription();

  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl: string = environment.assetsImagesBaseUrl;

  showPkgs = false;
  showProfile = false;

  private unsubscribe: Subject<void> = new Subject();
  userCompany: any;

  projects: ProjectModel[] = [];
  projectView = "All Projects";
  selectProject: ProjectModel = new ProjectModel;

  userId: string = ''
  exportTodoIdsSelection: string[] = [];

  allTimesheetEntries: ITimeSheet = {
    ProjectDetails: [],
    TodoList: [],
    TeamMembers: []
  }

  timesheetEntriesByProductId: TimeSheet[] = [];

  TotalBillableHours = 0;
  TotalRevenue = 0
  TotalTimeSpent = 0
  TotalTodosCount = 0

  startDate = new Date().toISOString();
  endDate = new Date().toISOString();

  ProjectStatus: any[] = [];
  TeamIds: any[] = [];
  TeamMemberIds: any[] = [];
  SprintIds: any[] = [];
  IsBillable: boolean = true;
  TeamMember: any;
  isMember: boolean = false;
  isAllProject: boolean = false;

  constructor(private store$: Store,
    private router: Router,
    private actions$: Actions,
    private dialog: MatDialog,
    private toastr: ToastrService,
    private timesheet$: TimesheetService,
    private todo$: TodoService,
    private notifier$: NotifierService,
    private location: Location) {
    this.initTenantUsers();

    this.store$.select(projectActions.selectAllProjects)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(projects => {
        this.projects = projects.filter(project => project != undefined)

        if (this.projects.length) {
          if (this.projects[0].Id) {
            // Select the first project and display it
            this.projectView = this.projects[0].Name;
            this.selectProject = this.projects[0];

            let start = new Date()
            let end = new Date()
            start.setDate(start.getDate() - 1);
            end.setDate(end.getDate() + 7);

            this.startDate = start.toISOString()
            this.endDate = end.toISOString()

            this.getTimeSheetDataByProjectId(this.projects[0].Id)
          }
        }
      });

    this.store$.select(selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(comp => { console.log(comp); this.userCompany = comp; });

    this.getTimeSheetData();

    this.actions$.pipe(ofType(timesheetActions.fetchTimeSheetsSuccess))
      .subscribe(({ result }) => {
         console.log(result)
        this.allTimesheetEntries = result;

        let pagination = result.TodoList as Pagination

        if (typeof pagination.PageNumber == 'number')
          this.pageNumber = pagination.PageNumber;

        if (typeof pagination.PageSize == 'number')
          this.pageSize = pagination.PageSize;

        if (typeof pagination.TotalSize == 'number')
          this.totalResults = pagination.TotalSize;
      });

      this.actions$.pipe(ofType(timesheetActions.fetchTimeSheetsByProjectSuccess))
      .subscribe((data) => {
        console.log(data);
        if(data.result){
          this.isAllProject = true
          this.allTimesheetEntries = data.result['ProjectDetails'];
        }
      })

    this.actions$.pipe(ofType(timesheetActions.fetchTimesheetStatsSuccess))
      .subscribe(({ result }) => {
        console.log(result)
        this.TotalBillableHours = result.TotalBillableHours == "00:00:00" ? 0 : result.TotalBillableHours
        this.TotalRevenue = result.TotalRevenue
        this.TotalTimeSpent = result.TotalTimeSpent == "00:00:00" ? 0 : result.TotalTimeSpent
        this.TotalTodosCount = result.TotalTodosCount
      });
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  totalResults = 0;
  pageNumber = 1;
  pageSize = 10;

  getTimeSheetData() {
    if (this.projectView == 'All Projects') {

      let query: QueryParamsModel = {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        sortField: ''
      }

      let data = {
        ProjectStatus: this.ProjectStatus,
        TeamIds: this.TeamIds,
        TeamMemberIds: this.TeamMemberIds,
        IsBillable: this.IsBillable,
        GetForAllProjects: true
      }

       console.log(query)
      this.subscriptions.add(
        this.store$.dispatch(timesheetActions.fetchTimeSheetsByProjectId({ page: query, projectIds: [], data, isArchived: false })))
      // this.store$.dispatch(timesheetActions.fetchTimeSheets({page: query}))) 

      this.subscriptions.add(
        this.store$.dispatch(timesheetActions.fetchTimesheetStats({ page: query, projectIds: [], data })))
      }
  }

  getTimeSheetDataByProjectId(projectId: string) {
    this.isAllProject = false

    let query: QueryParamsModel = {
      pageNumber: this.pageNumber,
      pageSize: this.pageSize,
      sortField: '',
      startDate: this.startDate,
      endDate: this.endDate
    }

    let data = {
      ProjectStatus: this.ProjectStatus,
      TeamIds: this.TeamIds,
      TeamMemberIds: this.TeamMemberIds,
      // IsBillable: null
      IsBillable: this.IsBillable
    }
    console.log(query, data);

    this.subscriptions.add(
      this.store$.dispatch(timesheetActions.fetchTimeSheetsByProjectId({ page: query, projectIds: [projectId], data, isArchived: false })))

    this.subscriptions.add(
      this.store$.dispatch(timesheetActions.fetchTimesheetStats({ page: query, projectIds: [projectId], data })))
  }

  getProjectTimeSheetData() {
    let query: QueryParamsModel = {
      pageNumber: this.pageNumber,
      pageSize: this.pageSize,
      startDate: this.startDate,
      endDate: this.endDate,
    }

    let data = {
      ProjectStatus: this.ProjectStatus,
      TeamIds: this.TeamIds,
      TeamMemberIds: this.TeamMemberIds,
      IsBillable: this.IsBillable
    }

    let final = {...query, ...data}

    console.log(final);
    

    this.subscriptions.add(
      this.store$.dispatch(timesheetActions.fetchTimeSheetsByProject({ page: final })))
  }

  goToDetails(evt: any) {
    console.log(evt)
    this.pageNumber = 1
    this.pageSize = 10
    if (evt.data?.Id) {
      this.selectProject = evt.data;
      this.projectView = evt.data.Name;

      this.getTimeSheetDataByProjectId(evt.data.Id)
      // this.router.navigate(['/suite/pkg/project/project-dashboard/'+ evt.data.Id])
    } else this.goToViewAll()
  }

  goToViewAll() {
    this.pageNumber = 1
    this.pageSize = 10
    this.projectView = 'All Projects';
    // this.getTimeSheetData();
    this.getProjectTimeSheetData()
  }

  goBack() {
    this.location.back();
  }

  private initTenantUsers() {
    this.store$
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((comp: any) => {
        this.userId = comp.user.Id;
      });
  }

  teamsSelection(selection: string[]) {
    this.TeamIds = selection.filter(id => id != '-1');

    this.getTimeSheetDataByProjectId(this.selectProject.Id)
  }

  teamMembersSelection(selection: any[]) {
    if(this.isAllProject){
      
    }


    if (selection.length) {
      this.TeamMember = selection[0];
      this.TeamMemberIds = [selection[0].id];
      this.isMember = true
    } else {
      this.TeamMember = '';
      this.TeamMemberIds = [];
      this.isMember = false
    }
    this.getTimeSheetDataByProjectId(this.selectProject.Id)
  }

  sprintsSelection(selection: string[]) {
    this.SprintIds = selection.filter(id => id != '-1');
    this.getTimeSheetDataByProjectId(this.selectProject.Id)
  }

  isBillableSelection(selection: any[]) {
    this.IsBillable = selection.filter(id => id != '-1')[0];
    this.getTimeSheetDataByProjectId(this.selectProject.Id)
  }

  updateDateRange(evt: any) {
    if (Number(evt.length) > 1 && this.selectProject?.Id) {
      this.startDate = new Date(evt[0]).toISOString();
      this.endDate = new Date(evt[1]).toISOString();

      this.getTimeSheetDataByProjectId(this.selectProject.Id)
    }
  }

  getNewPage(num: number) {
    if (num) {
      this.pageNumber = num;

      if (this.projectView == 'All Projects') {
        this.getTimeSheetData()
      } else this.getTimeSheetDataByProjectId(this.selectProject.Id)
    }
  }

  getNewPageProject(num: number) {
    if (num) {
      this.pageNumber = num;
      this.getProjectTimeSheetData()
    }
  }

  editTodo(todoId: string) {
    let todo: any;

    if (todoId)
      // this.router.navigate(['/suite/pkg/project/edit-todo/'+todoId])
      this.notifier$.loading.next(true)
    this.todo$.fetchTodoById(todoId).subscribe({
      next: res => {
        this.notifier$.loading.next(false)
        if (res)
          todo = res.Data
        console.log(todo);
        if (todo) {
          let dialogConfig = new MatDialogConfig();
          dialogConfig.minHeight = '50vh';
          dialogConfig.maxHeight = '90vh';
          dialogConfig.minWidth = '30%';
          dialogConfig.maxWidth = '100%';
          dialogConfig.backdropClass = 'back-drop'
          dialogConfig.panelClass = 'custom-popup-child'
          dialogConfig.disableClose = true
          dialogConfig.data = { type: 'free', sprintId: '', project: '', edit: todo }

          this.dialog.open(NewTodoComponent, dialogConfig)
            .afterClosed().subscribe((el) => {
              this.getTimeSheetDataByProjectId(this.selectProject.Id)
              // this.goBack();
            })
        }
      }, error: err => {
        this.notifier$.loading.next(false)
      }
    })
  }

  deleteTodo(todoId: string) {
    this.store$.dispatch(timesheetActions.removeTimeSheet({ id: todoId }));

    this.actions$.pipe(ofType(timesheetActions.removeTimeSheetSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(data => {
        this.toastr.info('', data.message);
        this.getTimeSheetDataByProjectId(this.selectProject.Id)
      })

    this.actions$.pipe(ofType(timesheetActions.removeTimeSheetFailure))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(data => { this.toastr.error('', 'Failed to delete!') })
  }


  updateRecorded(todoId: string, time: any) {
    this.store$.dispatch(timesheetActions.updateRecordedTimeForTodo({ todoId, time }));

    this.actions$.pipe(ofType(timesheetActions.updateRecordedTimeForTodoSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(data => {
        this.toastr.info('Time was Recorded successfully', '');

        this.getTimeSheetDataByProjectId(this.selectProject.Id)
      })

    this.actions$.pipe(ofType(timesheetActions.updateRecordedTimeForTodoFailure))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(({ err }) => { this.toastr.error(err?.error?.ResponseMessage, 'Failed to Record Time!') })
  }


  archiveMultipleTodos() {
    console.log(this.exportTodoIdsSelection);

    this.store$.dispatch(timesheetActions.archiveTodo({ todoIds: this.exportTodoIdsSelection }));

    this.actions$.pipe(ofType(timesheetActions.archiveTodoSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(data => {
        this.toastr.info('Archived successfully', '');

        this.getTimeSheetDataByProjectId(this.selectProject.Id)
      })

    this.actions$.pipe(ofType(timesheetActions.archiveTodoFailure))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(({ err }) => { this.toastr.error(err?.error?.ResponseMessage, 'Failed to Archive Todo!') })
  }


  unarchiveMultipleTodos() {
    console.log(this.exportTodoIdsSelection);

    this.store$.dispatch(timesheetActions.unarchiveTodo({ todoIds: this.exportTodoIdsSelection }));

    this.actions$.pipe(ofType(timesheetActions.unarchiveTodoSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(data => {
        this.toastr.info('Unarchived successfully', '');

        this.getTimeSheetDataByProjectId(this.selectProject.Id)
      })

    this.actions$.pipe(ofType(timesheetActions.unarchiveTodoFailure))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(({ err }) => { this.toastr.error(err?.error?.ResponseMessage, 'Failed to Unarchive Todo !') })
  }


  toggleLock(todoId: string, lockStatus: boolean, isBillable: boolean) {
     console.log(this.exportTodoIdsSelection);
    let metadata = {
      LockTodo: !lockStatus,
      IsBillable: !isBillable,
      UserId: this.userId
      // LockTodo: lockStatus ? false : true,
      // ApprovalStatus: "Pending",
      // IsBillable: isBillable ? false : true,
      // Comment: "string",
    }

    this.store$.dispatch(timesheetActions.updateTodoMetadata({ todoId, metadata }));

    this.actions$.pipe(ofType(timesheetActions.updateTodoMetadataSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(data => {
        this.toastr.info('Locked successfully', '');

        this.getTimeSheetDataByProjectId(this.selectProject.Id)
      });

    this.actions$.pipe(ofType(timesheetActions.updateTodoMetadataFailure))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(({ err }) => { this.toastr.error(err?.error?.ResponseMessage, 'Failed to Lock Todo!') })
  }


  toggleMultipleLock() {
    console.log(this.exportTodoIdsSelection);

    this.store$.dispatch(timesheetActions.lockMultipleTodos({ todoIds: this.exportTodoIdsSelection }));

    this.actions$.pipe(ofType(timesheetActions.lockMultipleTodosSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(data => {
        console.log(data)
        this.toastr.info('Locked todos successfully', '');

        this.getTimeSheetDataByProjectId(this.selectProject.Id)
      })

    this.actions$.pipe(ofType(timesheetActions.lockMultipleTodosFailure))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(({ err }) => { this.toastr.error(err?.error?.ResponseMessage, 'Failed to Lock Todos!') })
  }


  confirmationDialog(question: string, key: string, todoId: string, extraData: any): void {
     console.log(extraData)
    const dialogRef = this.dialog.open(ConfirmationModal, {
      data: { question, key }
    });
    dialogRef.afterOpened().subscribe(() => {
    });
    dialogRef.afterClosed().subscribe(result => {
       console.log(result);
      if (result && result['key'] == "updateRecord") {
        this.updateRecorded(todoId, extraData.updatedTime)
      }
      else if ((result && result['key'] == "delete" && todoId)) {
        this.deleteTodo(todoId)
      }
      else if ((result && result['key'] == "archiveTodos")) {
        this.archiveMultipleTodos()
      }
      else if ((result && result['key'] == "unarchiveTodos")) {
        this.unarchiveMultipleTodos()
      }
      else if ((result && (result['key'] == "toggleLock" || result['key'] == "toggleIsBillable"))) {
        this.toggleLock(todoId, extraData.todoStatus, extraData.isBillable)
      }
      else if ((result && result['key'] == "toggleMultipleLock")) {
        this.toggleMultipleLock()
      }

    })
  }
}
