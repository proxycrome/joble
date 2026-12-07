import { Component, Inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { environment } from 'src/environments/environments';
// NGRX
import { Store } from '@ngrx/store';
import { createProjectModel, ProjectModel } from 'src/app/suite/features/shared/models/project/project.model';
import * as ProjectActions from '@store/project.store';
import * as SprintActions from '@store/sprint.store';
import * as TodoActions from '@store/todo.store';
import * as TimeSheetActions from '@store/timesheet.store';
import * as UserActions from '@store/user.store';
import * as AuthActions from '@store/auth.store';
import * as TeamMemberActions from '@store/team-member.store';
import { Actions, ofType } from '@ngrx/effects';
// RXJS
import { Observable, Subject, takeUntil } from 'rxjs';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { DateHelper } from 'src/app/suite/features/shared/helpers/data.helper';
import { FormControl, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import * as moment from 'moment';
import { createTimeSheet } from 'src/app/suite/features/shared/models/project/timesheet.model';
import { QueryParamsModel } from 'src/app/suite/features/shared/models/base/query-param.model';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TimetoSeconds } from 'src/app/suite/features/shared/helpers/date-time.helper';

@Component({
  selector: 'app-add-timesheet-page',
  templateUrl: './add-timesheet-page.component.html',
  styleUrls: ['./add-timesheet-page.component.scss']
})
export class AddTimesheetPageComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
  private unsubscribe: Subject<void> = new Subject();

  private extraTime: number = 30

  // projectName = '';
  // startDate: Date = moment(new Date()).add(this.extraTime, 'm').toDate();
  // dueDate: Date = moment(new Date()).add(this.extraTime*2, 'm').toDate();
  // projectDuration = '';
  // status = '';
  // amount = 0;
  // projectRate = 0;
  // frequency = 'Hourly';
  // currencyType = '';
  // isBillable = true;
  // billableInterval = '';

  summary: string = "";
  todoName: string = "";
  description: string = "";
  duration: string = "";
  // startDate: Date = moment(new Date()).add(this.extraTime, 'm').toDate();
  startDate: any = new Date().toISOString();
  startTime: any = moment(new Date()).add(this.extraTime, 'm').toDate();
  endTime: any = moment(new Date()).add(this.extraTime * 2, 'm').toDate();
  status: string = "";
  timeSpent: string = "";
  memberId: string = "";
  projectId: string = "";
  isBillable: boolean = true;
  amountPerHour: number = 0;
  userId: string = ""

  type: string = 'Project'

  required = Validators.required;

  newProjectCreated = false;
  projects: any[] = [];
  fullProjects: any[] = [];
  members: any[] = [];
  latestProject: any = new ProjectModel;

  selectedTeamMembers: any[] = [];

  created$: Observable<any>;
  hasError$: Observable<any>;
  sprintId: any;
  sprints: any;
  allsprints: any;
  selectedProject: ProjectModel | undefined;
  tenantMembers: any = [];
  selectedTeamMembersId: string[] = [];
  meetingOwner: any;
  clientId: any;
  allTodos: any;
  todoId: any;
  durationNumber: number = 1;
  durationText: string = 'Hours';

  durationList: any = [
    { id: 1, value: 'Minutes' },
    { id: 2, value: 'Hours' },
    { id: 3, value: 'Days' },
    { id: 4, value: 'Weeks' },
  ]

  constructor(
    private store$: Store,
    private actions$: Actions,
    private router: Router,
    private toastr: ToastrService,
    private location: Location,
    private route: ActivatedRoute,
    private _ui: UiStateService,
    private dialogref: MatDialogRef<AddTimesheetPageComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {
    this.initTenantUsers()
    // this.changeTime()
    // this.store$.dispatch(UserActions.searchTeamMembers({nameParam: ''}));
    // this.onDateChange()
    setTimeout(() => {
      this._ui.toggleBackdropVisibility(true);
    }, 10);
    // this.store$.dispatch(ProjectActions.fetchProjects());
    // if (this.route.snapshot.params['projectid']) this.projectId = this.route.snapshot.params['projectid'];

    this.created$ = this.actions$.pipe(ofType(TimeSheetActions.addTimeSheetSuccess));
    this.hasError$ = this.actions$.pipe(ofType(TimeSheetActions.addTimeSheetFailure));


    this.actions$.pipe(ofType(SprintActions.fetchSprintsByProjectIdSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(res => {
        if (res) {
           console.log(res)
          // this.fullProjects = res.filter(r => r != undefined)
          // this.projects = this.fullProjects.map(item => ({ id: item.Id, value: item.Name }));
          // console.log(this.projects)
          this.sprints = res.result.items.map(item => ({ id: item.Id, value: item.Name }))
          this.sprintId = res.result.items[0].Id
        }
      });

    this.store$.select(TodoActions.selectAllTodos)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(res => {
        if (res) {
          console.log(res);
          this.allTodos = res.map(item => ({ id: item.Id, value: item.TodoName }))
        }
      })

    this.store$.select(ProjectActions.selectAllProjects)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(res => {
        if (res) {
          console.log(res)
          // this.fullProjects = res.filter(r => r != undefined)
          // this.projects = this.fullProjects.map(item => ({ id: item.Id, value: item.Name }));
          // console.log(this.projects)
          this.projects = res.map(item => ({ id: item.Id, value: item.Name }))
        }
      });

    this.store$.select(SprintActions.selectAllSprints)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(res => {
        if (res) {
          console.log(res)
          // this.fullProjects = res.filter(r => r != undefined)
          // this.projects = this.fullProjects.map(item => ({ id: item.Id, value: item.Name }));
          // console.log(this.projects)
          this.allsprints = res.map(item => ({ id: item.Id, value: item.Name }))
        }
      });

    this.store$.select(TeamMemberActions.selectAllTeamMembers)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe({
        next: (res: any) => {
          console.log(res);
          if (res) {
            let data = res.filter((r: any) => r != undefined)
            this.members = data.map((item: any) => ({ id: item.Email, value: item.FirstName + ' ' + item.LastName }));

            data.map((user: any) => {
              let mem = {
                id: user.Id,
                value: `${user.FirstName} ${user.LastName}`,
                email: user.Email,
                name: `${user.FirstName} ${user.LastName}`,
                photoURL: user.ProfilePictureUrl,
                avatarText: `${user.FirstName.slice(0, 1)}${user.LastName.slice(0, 1)}`
              }

              this.tenantMembers.push(mem)
            })
            this.meetingOwner = this.tenantMembers.find((e: any) => e.id == this.userId);
            this.memberId = this.meetingOwner.id
          }
        }
      });
  }

  ngOnInit(): void {
    this.projectId = this.data.project.Id
    this.selectedProject = this.data.project

    this.store$.dispatch(SprintActions.fetchSprintsByProjectId({ projectId: this.projectId }));
    console.log(this.projectId, 'project');
  }

  private initTenantUsers() {
    this.store$
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((comp: any) => {
        this.userId = comp.user.Id;
      });
  }

  // selectTeamMember(member: any) {
  //   if (member?.length > 0) {
  //     const selectedMembers = this.tenantMembers.filter((e: any) =>
  //       member.some((i: any) => i.id === e.email)
  //     );
  //     const externalMembers = member.filter((i: any) => i.isExternalMember);
  //     this.selectedTeamMembers = [...selectedMembers, ...externalMembers];
  //     this.selectedTeamMembersId = this.selectedTeamMembers.map(
  //       (rec) => rec.id
  //     );
  //   }
  // }

  onSubmit() {
    // let timespent = moment(this.endTime).diff(this.startTime + 'Z')
    // let m = new Date(timespent).toLocaleTimeString()
    // let d = moment(timespent).format('d.hh:mm:ss')

    this.convertDate()
    let timesheet: createTimeSheet = {
      Summary: this.summary,
      TodoName: this.summary,
      Description: this.description,
      StartTime: this.startTime,
      EndTime: this.endTime,
      StartDate: new Date(this.startDate).toISOString(),
      Duration: this.duration,
      Status: 'Completed',
      Comments: "",
      // TimeSpent: `${ this.timeSpent }:00:00`,
      TimeSpent: this.duration,
      MemberId: this.memberId,
      ClientName: this.clientId,
      Tags: [],
      ProjectId: this.projectId,
      IsBillable: this.isBillable,
      AmountPerHour: this.amountPerHour,
      UserId: this.userId,
      SprintId: this.sprintId
    }
     console.log(timesheet);
    //  console.log(this.billableInterval);
    //  console.log(this.currencyType);

    if (timesheet.ProjectId && this.duration && timesheet.TodoName) {

      // if (this.isBillable && !this.amountPerHour)
      //   this.toastr.warning('Kindly enter amount eg. 200', 'Project Is Billable');
      // else
      this.store$.dispatch(TimeSheetActions.addTimeSheet({ timesheet }));
    } else {
       console.log('Form is invalid');
      this.toastr.warning('Some required fields are empty', 'Incomplete Form');
    }

    this.created$.pipe(takeUntil(this.unsubscribe)).subscribe({
      next: ({ project }) => {
         console.log(project)
        this.newProjectCreated = true;
        this.latestProject = project;
        let query: QueryParamsModel = {
          pageNumber: 1,
          pageSize: 10,
          sortField: '',
          startDate: '',
          endDate: ''
        }

        let data = {
          ProjectStatus: [],
          TeamIds: [],
          TeamMemberIds: [],
          IsBillable: null
        }

        this.store$.dispatch(TimeSheetActions.fetchTimeSheetsByProjectId({ page: query, projectIds: [timesheet.ProjectId], data, isArchived: false }))
        // this.latestProject = this.store$.select(ProjectActions.selectLatestProject);
        this.toastr.info('Entry created successfully', 'Success!');
        this.dialogref.close('closed')
        // setTimeout(() => this.goBack(), 200);
      }
    })

    this.hasError$.pipe(takeUntil(this.unsubscribe)).subscribe({
      next: ({ err }) => {
        console.log(err)
        this.toastr.error(err.error.ResponseMessage, 'Failed to Add Entry!');
      }
    });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this._ui.toggleBackdropVisibility(false);
  }

  closeDialog() {
    this.goBack()
    // this.router.navigate(['/suite/pkg/project/timesheet/log'], { replaceUrl: true });
  }

  goBack() {
    this.location.back();
  }

  updateData(val: any, ctrlKey: string) {

    console.log(val)

    if (ctrlKey == 'client') {
      // console.log(val)
      this.clientId = val
    }

    if (val['id'] || val['value']) {
      if (ctrlKey == 'project') {
        // console.log(val)
        this.projectId = val.id;
        this.store$.dispatch(SprintActions.fetchSprintsByProjectId({ projectId: this.projectId }));
        this.getAmountInHours();
      } else if (ctrlKey == 'member') {
        // console.log(val)
        this.memberId = val.id
        this.meetingOwner = this.tenantMembers.find((e: any) => e.id == val.id);
      } else if (ctrlKey == 'sprint') {
        this.sprintId = val.id
      } else if (ctrlKey == 'todo') {
        this.todoId = val.id
        let todo = this.allTodos.find((e: any) => e.Id == val.id);
        this.setTodoDatas(todo)
      }
    }
  }

  setTodoDatas(todo: any) {
    this.description = todo.TodoDescription

  }

  getAmountInHours() {
    if (this.projectId && this.fullProjects.length) {
      let project: ProjectModel[] = this.fullProjects.filter(project => project.Id == this.projectId);
      console.log(project);

      if (project) this.amountPerHour = project[0].AmountPerSelectedFrequency
    }
  }

  changeTime() {
    let dateDiff = new DateHelper().dateDiff(this.startTime, this.endTime);
    if (dateDiff == 'illegal' || dateDiff == 'invalid') {
      this.toastr.warning('Start time cannot be after end time', 'Form is Incomplete');
      return
    } else this.timeSpent = dateDiff
  }

  onDateChange() {
    console.log(this.startDate)

    if (this.startDate) {
      let curDate = new Date();
      let dateDiff = new DateHelper().dateDiff(curDate, this.startDate);
      console.log()

      if (dateDiff == 'illegal' || dateDiff == 'invalid') {
        this.startDate = new Date();
        this.toastr.warning('Start Date must at least be today', 'Not Allowed');
        return;
      } else this.duration = dateDiff
    }

    // if (this.startDate && this.dueDate) {
    //   let dateDiff = new DateHelper().dateDiff(this.startDate, this.dueDate)
    //   console.log('Date Diff', dateDiff)

    //   if (dateDiff) {
    //     if (dateDiff == 'illegal' || dateDiff == 'invalid')
    //       this.toastr.warning('End/Due Date must be ahead of Start Date', 'Invalid Timeline');
    //     else
    //       this.projectDuration = dateDiff;
    //   }
    // }
  }

  convertDate() {
    this.startTime = new Date(this.startDate)

    let t: any = this.durationText == 'Minutes' ? this.durationNumber * 60 :
      this.durationText == 'Hours' ? this.durationNumber * 3600 :
        this.durationText == 'Days' ? this.durationNumber * 86400 :
          this.durationText == 'Weeks' ? this.durationNumber * 604800 : this.durationNumber * 3600

    let s = new Date().setSeconds(t)
    this.endTime = new Date(moment(this.startDate).add(t, 's').toDate())
    // let m = moment().diff(this.durationNumber, t) / 1000
    // let d = new Date(s).toISOString().substring(11, 19)
    let d = TimetoSeconds(t) 
    this.duration = d
  }

  // onTimeChange(cntrlKey: string) {
  //   if (cntrlKey == 'start' && this.startTime && this.startDate) {
  //     this.startDate = new Date (this.startDate.setTime(this.startTime.getTime()))
  //   }

  //   if (cntrlKey == 'end' && this.endTime) {
  //     this.endTime = new Date (this.endTime.setTime(this.endTime.getTime()))
  //   }

  // Run for duration computation
  // this.onDateChange();
  // }
}
