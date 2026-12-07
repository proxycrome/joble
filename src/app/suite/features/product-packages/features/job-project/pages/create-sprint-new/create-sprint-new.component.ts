import { Component, Inject, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { environment } from 'src/environments/environments';
// NGRX
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import * as TodoActions from '@store/todo.store';
import * as SprintActions from '@store/sprint.store';
import * as AuthActions from '@store/auth.store';
import * as ProjectActions from '@store/project.store';
// RXJS
import { Observable, Subject, Subscription, takeUntil } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { TodoModel } from 'src/app/suite/features/shared/models/project/todo.model';
import { Update } from '@ngrx/entity';
import { PermissionLists } from 'src/app/suite/features/shared/models/permissions.enum';
import { PermissionsService } from 'src/app/suite/features/shared/services/permissions.service';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import { selectCurrentUserCompany } from '@store/auth.store';
import { TourService } from 'ngx-ui-tour-md-menu';
import { CookieService } from 'ngx-cookie-service';
import { DateHelper } from 'src/app/suite/features/shared/helpers/data.helper';
import { ProjectModel } from 'src/app/suite/features/shared/models/project/project.model';
import * as moment from 'moment';
import { SprintTag } from 'src/app/suite/features/shared/models/project/tag.model';
import { MatChipEditedEvent, MatChipInputEvent } from '@angular/material/chips';
import { COMMA, ENTER, SPACE } from '@angular/cdk/keycodes';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';
import { UserService } from 'src/app/suite/features/shared/services/user.service';
import { MAT_DIALOG_DATA, MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material/dialog';
import { AddTeamMembersComponent } from '../../../pp-components/add-team-members/add-team-members.component';
import { SprintModel, createSprintModel } from 'src/app/suite/features/shared/models/project/sprint.model';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';


interface ITodo {
  time: string;
  topic: string;
  description: string;
  assignTo: string;
  isAM: boolean;
}


@Component({
  selector: 'app-create-sprint-new',
  templateUrl: './create-sprint-new.component.html',
  styleUrls: ['./create-sprint-new.component.scss']
})
export class CreateSprintNewComponent implements OnDestroy {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;
  private extraTime: number = 30
  selectedTab = "All";
  projects: any[] = [];
  allProjects!: ProjectModel[];
  filesArray: any = [];
  base64Array: any = [];
  todoTagsFromApi: any[] = []
  fectedTodos: TodoModel[] = [];
  isLoading = false;
  isPaused = true;
  currentUser: any = {};
  statusParam = '';
  permissions = PermissionLists
  activeTab = 1;
  startDate: Date = moment(new Date()).add(this.extraTime, 'm').toDate();
  dueDate: Date = moment(new Date()).add(1, 'd').toDate();
  todoSummary: string = '';
  dateerror: any;
  todoDescription = '';
  companyUser: any;
  readonly separatorKeysCodes = [ENTER, COMMA, SPACE] as const;
  sprintName : string = '';
  sprintSummary = '';
  sprintDescription = '';
  startTime: Date = moment(new Date()).add(this.extraTime, 'm').toDate();
  dueTime: Date = moment(new Date()).add(this.extraTime * 2, 'm').toDate();
  sprintDuration = '';
  tags = [];
  status = '';
  priority = '';

  private subscriptions: Subscription = new Subscription();
  private unsubscribe: Subject<void> = new Subject();
  fectedTodosOriginal: any = [];
  projectDuration: any;
  selectedProject: any;
  selectedTeamMemberAvatars: IAvatar[] = [];
  selectedTeamsAvatars: IAvatar[] = [];
  selectedExternalMemberAvatars: string[] = [];
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
  maxDate: any;
  minDate: any;
  step: number = 1;
  created$: Observable<any>;
  hasError$: Observable<any>;
  //createdUpdate$: Observable<any>;
  //hasErrorUpdate$: Observable<any>;
  todoStartDate!: string;
  todoEndDate!: string;
  todoDuration: any;
  selectedSprint: any;
  createSuccessful: boolean = false;
  userLists: any = [];
  teamLists: any = [];
  recentlyCreatedTodo: any;
  submitLoading: boolean = false;
  todos: ITodo[] = [];
  projectId: string = '';
  project: any;
  recentlyCreatedSprint: SprintModel = new SprintModel;
  selectedTeamsAvatar: IAvatar[] = [];

  constructor(
    private store$: Store, 
    private user$: UserService,
    private router: Router, 
    private route$: ActivatedRoute,
    private location: Location, 
    private toastr: ToastrService,
    private notifier: NotifierService,
    private permission$: PermissionsService,
    private tour$: TourService,
    private cookieService: CookieService,
    private todo$: TodoService,
    private actions$: Actions,
    private dialog: MatDialog,
    private _ui: UiStateService,
    private route: ActivatedRoute
    //private dialogref: MatDialogRef<CreateTodoNewComponent>,
    //@Inject(MAT_DIALOG_DATA) public data: any,
  ) {

    this.store$.select(selectCurrentUserCompany)
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(comp => { console.log(comp); this.currentUser = comp?.user, this.companyUser = comp });


  // let user = localStorage.getItem('currentUser');
  // if (user) {
  //   this.currentUser = JSON.parse(user).entities[JSON.parse(user).ids[0]];
  // }
  //this.fetchTenantTags();

  this.created$ = this.actions$.pipe(ofType(SprintActions.addSprintSuccess));
  this.hasError$ = this.actions$.pipe(ofType(SprintActions.addSprintFailure));

  this.projectId = this.route.snapshot.params['projectId'];
  console.log(this.projectId, 'this is a project id')
  if (this.projectId) this.fetchProjectById()
  this.user$.updateSelectedExternalMemberAvatars([])
  this.user$.updateSelectedTeamMemberAvatars([])
  this.user$.updateSelectedTeamAvatars([])

  this.user$.$selectedTeamMemberAvatars.subscribe((value: IAvatar[]) => {
    this.selectedTeamMemberAvatars = value
  })

  this.user$.$selectedTeamAvatars.subscribe((value: IAvatar[]) => {
    this.selectedTeamsAvatar = value
  })
  this.user$.$selectedExternalMemberAvatars.subscribe((value: string[]) => this.selectedExternalMemberAvatars = value)
  this.onDateChange()
  }

  openTodo(id: string){
    this.todo$.updateTodoDetailCtrl(true);
    this.todo$.updateTodoDetailList({ selectedId: id, list: [] })
  }

  ngOnInit(): void{
    this.tour$.initialize([{
      anchorId: 'add-todo',
      content: 'Create a new todo with or without a project',
      title: 'Add Todo',
      enableBackdrop: true,
      route: 'suite/pkg/project/todo-dashboard',
      popoverClass: 'custom-tour',
    },{
      anchorId: 'filter-todo',
      content: 'Filter Todos by the following filter',
      title: 'Filter Todo',
      enableBackdrop: true,
      route: 'suite/pkg/project/todo-dashboard',
      popoverClass: 'custom-tour',
      endBtnTitle: 'End',
    }], {
      route: 'suite/pkg/project'
    });
    let startTour = this.cookieService.get('tour')
    // if(startTour == '1') {
    //   this.cookieService.delete("tour")
    //   this.cookieService.set("tour", '2', 100)
    //   this.tour$.start()
    // }
  }

  goBack() {
    this.location.back();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  totalResults = 10;
  pageNumber = 1;
  pageSize = 5;

  updatePageNumber(pageNo: number) {
    console.log(pageNo)
    this.pageNumber = pageNo;

    this.fetchTodosByStatus(this.selectedTab);
  }

  fetchTenantTags() {
    this.actions$.pipe(ofType(SprintActions.fetchSprintTagsSuccess))
        .pipe(takeUntil(this.unsubscribe))
        .subscribe((res) => {
            let tags = res.tags.map((tag: SprintTag) => ({ name: tag.Id, value: tag.TagName }))
            if(!this.todoTagsFromApi.length) this.todoTagsFromApi = tags
            this.todoTagsFromApi = tags.filter((tg: any) => this.todoTagsFromApi.find((t: any) => t.value == tg.value))
        });
    }

  add(event: MatChipInputEvent) {
    const value = (event.value || '').trim();
    // Add our fruit
    if (value) {
      // this.phones.push(event.value);
      this.saveTagToApi(event.value)
      this.todoTagsFromApi.push({ value: event.value })
    }
    // Clear the input value
    event.chipInput!.clear();
  }

  remove(fruit: any,) {
      const index = this.todoTagsFromApi.indexOf(fruit);
      if (index >= 0) {
          this.todoTagsFromApi.splice(index, 1);
      }
  }

  edit(fruit: any, event: MatChipEditedEvent) {
      const value = event.value.trim();
      // Remove fruit if it no longer has a name
      if (!value) {
          this.remove(fruit);
          return;
      }

      // Edit existing fruit
      const index = this.todoTagsFromApi.indexOf(fruit);
      if (index >= 0) {
          this.todoTagsFromApi[index].name = value;
      }
  }

  saveTagToApi(tagName: string) {
    let tenantId = this.companyUser.tenant.Id;
    let userId = this.companyUser.UserId;

    if (tenantId) {
      this.store$.dispatch(SprintActions.createSprintTag({ TagName: tagName, TenantId: tenantId, UserId: userId }));

      this.actions$.pipe(ofType(SprintActions.createSprintTagSuccess))
        .pipe(takeUntil(this.unsubscribe))
        .subscribe((res) => { this.fetchTenantTags() });
    }
  }

        validateForm() {
          let dateDiff = new DateHelper().dateDiff(this.startDate, this.dueDate);
          let startDiff = new DateHelper().dateDiff(new Date(), this.startDate);
      
          if (!this.sprintSummary ||
            (dateDiff == 'illegal' || dateDiff == 'invalid') ||
            (startDiff == 'illegal' || startDiff == 'invalid')) {
            this.toastr.warning('Supply all data correctly', 'Form is Incomplete');
            return false;
          }
      
          return true;
        }
      

      fetchTodosByStatus(selectedTab: string) {
        console.log('selectedTab', selectedTab)
        if(this.selectedTab != selectedTab){
          this.selectedTab = selectedTab;
          this.pageNumber = 1
          this.pageSize = 5
          this.totalResults = 0
        }
          
        if (selectedTab == "All") this.statusParam = '';
        else if (selectedTab == "Todo") this.statusParam = 'Todo';
        else if (selectedTab == "Overdue") this.statusParam = 'Overdue';    else if (selectedTab == "Completed") this.statusParam = 'Completed';
        else if (selectedTab == "In-Progress") this.statusParam = 'InProgress';
        
        console.log('statusParam', this.statusParam)
        // this.store$.dispatch(TodoActions
        //   .fetchTodosByUserId({ 
        //     userId: this.currentUser['Id'], 
        //     page: { pageNumber: this.pageNumber, pageSize: this.pageSize, statusParam: this.statusParam, app: 'Joble' }
        //   }))
        this.notifier.updateLoading(true)
        this.todo$.fetchTodosByUserId(this.currentUser.Id, {pageNumber: this.pageNumber, pageSize: this.pageSize, statusParam: this.statusParam, app: 'Joble'}).subscribe({
          next: res=>{
            this.fectedTodos = [];
            this.notifier.updateLoading(false)
            if(res.ResponseCode == '200'){
              let result = res.Data
              this.totalResults = result.TotalSize
              if (result['Items']){
                console.log(result['Items']);
                
                this.fectedTodos = (this.selectedTab != 'In-Progress') ? 
                result['Items'] : 
                result['Items'].filter((todo: TodoModel) =>( todo.TodoStatus != 'Todo' &&  todo.TodoStatus != 'OverDue' &&  todo.TodoStatus != 'Completed')); 
                this.fectedTodosOriginal = 
                (this.selectedTab != 'In-Progress') ? 
                result['Items'] : 
                result['Items'].filter((todo: TodoModel) =>( todo.TodoStatus != 'Todo' &&  todo.TodoStatus != 'OverDue' &&  todo.TodoStatus != 'Completed')); 
              }
      
              else this.fectedTodos = [];
            }
          }, error: err =>{
            this.notifier.updateLoading(false)
          }
        })
      }

    goToCalendar() {
        this.router.navigate(['/suite/pkg/calendar'], {
          queryParams: { activeTab: 'calender' },
        });
    }

  recieveFiles(files: any) {
    if (files) {
        this.filesArray = Array.from(files)
        console.log(this.filesArray);

        for (let index = 0; index < files.length; index++) {
            const file = files[index];
            this.base64Array.push(file)
        }
    }
  }

  initTenantUser(eve? : any) {
    if(eve == 'update') {
      this.statusParam = 'InProgress';  
      this.selectedTab = 'In-Progress';
    }
    this.store$
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((comp: any) => {
        this.currentUser = comp.user;
        this.store$.dispatch(TodoActions.fetchTodosByUserId({ userId: this.currentUser['Id'], page: { pageNumber: 1, pageSize: 100, statusParam: '', app: 'Joble' }}))
        this.fetchTodosByStatus(this.selectedTab);
      });
  }

    searchTodo(key: string){
      if(key){
        this.fectedTodos = this.fectedTodos.filter(e => e.TodoSummary.toLowerCase().includes(key.toLowerCase()) || e.TodoId.toLowerCase().includes(key.toLowerCase()))
      } else this.fectedTodos = this.fectedTodosOriginal
    }

    checkPerm(perm: string){
      return this.permission$.isPermitted(perm)
    }


    showContent(tabNumber: number) {
      this.activeTab = tabNumber;
    }

    onDateChange() {
      if (this.startDate) {
        let curDate = new Date();
        let dateDiff = new DateHelper().dateDiff(curDate, this.startDate);
        console.log(dateDiff, 'this is the date difference ')
        if (dateDiff == 'illegal' || dateDiff == 'invalid') {
          this.toastr.warning('Start Date must at least be today', 'Not Allowed');
          return;
        }
      }

      if (this.startDate && this.dueDate) {
        let dateDiff = new DateHelper().dateDiff(this.startDate, this.dueDate)

        if (dateDiff) {
          if (dateDiff == 'illegal' || dateDiff == 'invalid')
            this.toastr.warning('End/Due Date must be ahead of Start Date', 'Invalid Timeline');
          else
            this.sprintDuration = dateDiff;
        }
      }
    }fetchSprints(project: any) {
      console.log(project)
      this.selectedProject = project
      if (project['id'])
        this.store$.dispatch(SprintActions.fetchSprintsByProjectId({ projectId: project['id'] }));
    }

    fetchProjectById() {
      this.store$.select(ProjectActions.selectProjectById(this.projectId)).subscribe((project: any) => {
        this.project = project
        this.maxDate = project.EndDate
        this.minDate = project.StartDate
        // else callApiFromSprint
      });
    }

    onTimeChange(cntrlKey: string) {
      this.onDateChange();
    }

    onSubmit() {
      let membersIds = this.selectedTeamMemberAvatars.map((a: IAvatar) => a.id) || [];
  
      let isValid = this.validateForm()
  
      if (isValid) {
        let sprint: createSprintModel = {
          Name: this.sprintSummary,
          Summary: this.sprintSummary,
          Description: this.sprintDescription,
          StartDate: this.startDate,
          EndDate: this.dueDate,
          TagIds: this.tags,
          Duration: "",
          ExternalMembersEmails: this.selectedExternalMemberAvatars,
          memberIds: membersIds,
          Status: 'Active',
          StartTime: this.startDate,
          EndTime: this.dueDate,
          //  StartTime: `${this.startDate}`,
          //  EndTime:  `${this.dueDate}`,
          UserId: this.currentUser?.Id || null
        }
        console.log(sprint);
  
        this.store$.dispatch(SprintActions.addSprint({ sprint, projectId: this.projectId }));
  
        this.created$.pipe(takeUntil(this.unsubscribe)).subscribe({
          next: ({ sprint }) => {
            console.log(sprint);
            this.toastr.info('Sprint was created successfully', 'Sprint Created');
            this.recentlyCreatedSprint = sprint;
  
            //  Clear persisted Team members from form
            this.user$.updateSelectedExternalMemberAvatars([]);
            this.user$.updateSelectedTeamMemberAvatars([]);
  
            if (this.projectId) {
              setTimeout(() => {
                this.createSuccessful = true;
                this.router.navigate(['/suite/pkg/project/project-dashboard/'+this.project.Id], { replaceUrl: true })
                //this._ui.toggleBackdropVisibility(true);
              }, 10);
            }
          }
        })
  
        this.hasError$.pipe(takeUntil(this.unsubscribe)).subscribe({
          next: (p) => {
              this.submitLoading = false;
              console.log(p);
              if (p.err.statusText === "Unknown Error") {
                this.toastr.info('Sprint was created successfully', 'Sprint Created');
                this.router.navigate(['/suite/pkg/project/project-dashboard/'+this.project.Id], { replaceUrl: true })
              } else {
                  this.toastr.error(p.err.error.ResponseMessage || p.err.error, 'Failed to Create');
              }
          }
      });
      }
    }
  
          /* onDateChange() {
            let startDate = `${moment(this.startDate + ' Z').toISOString()?.split('T')[0]
              }T${moment(this.startTime + 'Z').toISOString()?.split('T')[1]}`;
        
            let dueDate = `${moment(this.dueDate + ' Z').toISOString()?.split('T')[0]}T${moment(this.dueTime + 'Z').toISOString()?.split('T')[1]
              }`;
        
            console.log(this.startDate)
            console.log(this.dueDate)
        
        
            if (this.startDate) {
              let curDate = new Date();
              let dateDiff = new DateHelper().dateDiff(curDate, startDate);
        
              if (dateDiff == 'illegal' || dateDiff == 'invalid') {
                this.startDate = new Date();
                this.toastr.warning('Start Date must be ahead of the current date and time', 'Not Allowed');
                return;
              }
            }
        
            if (this.startDate && this.dueDate) {
              let dateDiff = new DateHelper().dateDiff(startDate, dueDate)
              console.log('Date Diff', dateDiff)
        
              if (dateDiff) {
                if (dateDiff == 'illegal' || dateDiff == 'invalid')
                  this.toastr.warning('End/Due Date must be ahead of Start Date', 'Invalid Timeline');
                else
                  this.sprintDuration = dateDiff;
              }
            }
          } */

      openMembersDialog() {
        let dialogConfig = new MatDialogConfig();
        dialogConfig.minHeight = '50vh';
        dialogConfig.maxHeight = '90vh';
        dialogConfig.width = '30%';
        // dialogConfig.maxWidth = '100%';
        dialogConfig.backdropClass = 'back-drop'
        dialogConfig.panelClass = 'custom-popup-child'
        dialogConfig.data = {userlist: this.userLists}

        this.dialog.open(AddTeamMembersComponent, dialogConfig)
            .afterClosed().subscribe((el: any) => {
                if (el) {
                    // this.dataList = el
                    this.userLists = el
                    console.log(this.userLists);
                    let avatar = this.userLists.map((data: any) => ({ image: data.photoURL, id: data.Id, name: data.name }));
                    this.selectedTeamMemberAvatars = avatar
                }
            })
      }


      addNewRow() {
        this.todos.push({ time: '00:00', topic: '', description: '', assignTo: '', isAM: true  });
      }

      toggleAMPM(todo: ITodo) {
        todo.isAM = !todo.isAM;
      }


}
