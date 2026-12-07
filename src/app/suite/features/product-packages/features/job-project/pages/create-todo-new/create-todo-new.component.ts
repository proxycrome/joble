import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  Inject,
  OnDestroy,
  ViewChild,
  HostListener,
  EventEmitter,
  Output,
  ViewChildren,
  QueryList,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DatePipe, Location } from '@angular/common';
import { environment } from 'src/environments/environments';
// NGRX
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import * as TodoActions from '@store/todo.store';
import * as SprintActions from '@store/sprint.store';
import * as AuthActions from '@store/auth.store';
import * as ProjectActions from '@store/project.store';
// RXJS
import {
  map,
  Observable,
  startWith,
  Subject,
  Subscription,
  takeUntil,
  tap,
} from 'rxjs';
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
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogConfig,
  MatDialogRef,
} from '@angular/material/dialog';
import { AddTeamMembersComponent } from '../../../pp-components/add-team-members/add-team-members.component';
import * as XLSX from 'xlsx';
import { AvatarCharacterModel } from 'src/app/suite/features/shared/models/ai-models/avatar-character';
import * as aiActions from '@store/ai-avatar.store';
import * as TeamActions from '@store/team-member.store';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { MatSelect } from '@angular/material/select';
import { FormControl } from '@angular/forms';
import * as dayjs from 'dayjs/esm';
import { Dayjs } from 'dayjs/esm';
import { DateRange } from '@angular/material/datepicker';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { normalizeTime } from 'src/app/suite/features/shared/components/calendar/utils';
// import { DatetimeInputComponent } from '../../../../../shared/components/calendar/datetime-input/datetime-input.component';

interface ITodo {
  time?: {
    startDate: Date;
    endDate: Date;
  };
  title: string;
  summary?: string;
  description: string;
  priority: string;
  startDate: any;
  dueDate: any;
  assignTo: any[];
  suggestedTime?: any;
  tags: any[];
  tagText?: string;
  isDropdownOpen?: boolean;
  isAM?: boolean;
  isPriorityDropdownOpen?: boolean;
  selectedTeamMemberAvatars: IAvatar[];
  showTimeEstimate?: boolean;
  duration?: any;
  showAssigneeComponent?: boolean;
  openTag?: boolean;
  editingTag?: any;
  isInvalid?: {
    title: boolean;
    priority: boolean;
    duration: boolean;
    startDate: boolean;
    dueDate: boolean;
  };
}

interface MeetingTeamMember {
  id: string;
  email: string;
  name: string;
  selected: boolean;
  image: string;
  avatarText: string;
}

interface Assignee {
  initials: string;
  name: string;
}

interface PriorityOption {
  value: string;
  label: string;
  iconSrc: string;
}

@Component({
  selector: 'app-create-todo-new',
  templateUrl: './create-todo-new.component.html',
  styleUrls: ['./create-todo-new.component.scss'],
})
export class CreateTodoNewComponent implements OnDestroy {
  @Output() selectionChange = new EventEmitter<any[]>();
  dropdownVisible = false;
  priorityDropdown = false;
  searchControl = new FormControl('');
  searchTerm: string = '';
  filteredTeamMembers: MeetingTeamMember[] = [];
  @ViewChild('assignSelect') assignSelect!: MatSelect;
  @ViewChild('prioritySelect') prioritySelect!: MatSelect;
  @ViewChild('searchInput') searchInput!: ElementRef;
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;
  private extraTime: number = 30;
  selectedTab = 'All';
  projects: any[] = [];
  allProjects!: ProjectModel[];
  filesArray: any = [];
  base64Array: any = [];
  todoTagsFromApi: any[] = [];
  fectedTodos: TodoModel[] = [];
  isLoading = false;
  isPaused = true;
  currentUser: any = {};
  statusParam = '';
  permissions = PermissionLists;
  activeTab = 2;
  startDate: Date = moment(new Date()).add(this.extraTime, 'm').toDate();
  dueDate: Date = moment(new Date()).add(1, 'd').toDate();
  todoSummary: string = '';
  dateerror: any;
  todoDescription = '';
  companyUser: any;
  readonly separatorKeysCodes = [ENTER, COMMA, SPACE] as const;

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
  createdBulk$!: Observable<any>;
  hasError$: Observable<any>;
  createdUpdate$: Observable<any>;
  hasErrorUpdate$: Observable<any>;
  startTime: Date = moment(new Date()).add(this.extraTime, 'm').toDate();
  dueTime: Date = moment(new Date())
    .add(this.extraTime * 2, 'm')
    .toDate();
  todoStartDate!: string;
  todoEndDate!: string;
  todoDuration: any;
  selectedSprint: any;
  status: any = 'Todo';
  priority: any = 'Low';
  createSuccessful: boolean = false;
  userLists: any = [];
  teamLists: any = [];
  recentlyCreatedTodo: any;
  submitLoading: boolean = false;
  todos: ITodo[] = [];
  selectedFile: File | null = null;
  fileSizeError: string | null = null;
  maxFileSize = 1 * 1024 * 1024; // 1 MB
  avatarCharacter!: AvatarCharacterModel | null;
  userId: string = '';
  displayedTime: string | null = null;
  showTimeEstimateComponent = false;
  initialValue = '2w';
  priorityControl = new FormControl('medium');
  isOpen = false;

  priorityOptions: PriorityOption[] = [
    { value: 'High', label: 'High', iconSrc: 'assets/icons/flag.svg' },
    { value: 'Medium', label: 'Medium', iconSrc: 'assets/icons/flag.svg' },
    { value: 'Low', label: 'Low', iconSrc: 'assets/icons/flag.svg' },
  ];
  priorities = [
    { label: 'Low', value: 0 },
    { label: 'Medium', value: 1 },
    { label: 'High', value: 2 },
  ];
  tagsArray: string[] = [];
  showInput: boolean = false;
  @ViewChild('tagInput') tagInput!: ElementRef;
  todoSelectedStartDate!: any;
  todoSelectedEndDate!: any;
  noDisplay!: string;
  selectedIndex: number | null = null;
  tagComponentIndex: number | null = null;
  currentDateValue: number = 1688803163000;
  isTodoCreating: boolean = false;
  teamMember!: IAvatar;
  hoverIndex!: any;
  tagInputText!: any;
  editTagIndex: number | null = null;

  userTenantTeamMembers$ = this.store$
    .select(TeamActions.selectAllTeamMembers)
    .pipe(
      startWith([]),
      map((data) =>
        data.map(
          (user: any) =>
          ({
            id: user.Id,
            email: user.Email,
            name: `${user.FirstName} ${user.LastName}`,
            image: user.ProfilePictureUrl,
            //selected: this.data.userlist.find((el: any) => user.Id == el.id ) ? true : false,
            avatarText: `${user.FirstName.slice(0, 1)}${user.LastName.slice(
              0,
              1
            )}`,
          } as MeetingTeamMember)
        )
      )
    );
  team_members: MeetingTeamMember[] | undefined;
  readonly meetingNotificatonTimes$ = this.meetingService
    .getMeetingNotificatonTime()
    .pipe(
      map((data) => data.map(({ value: id, title: value }) => ({ id, value })))
    );
  customNotifyMe!: any;
  selectedMembers: any[] = [];
  assigneeProfileHeight = 30;
  assigneeProfileWidth = 30;
  assigneeProfileFontSize = 12;
  isFloatingChartOpen!: boolean;
  normalizeTimeMark: number = 30;
  priorityMap: Record<string, number> = { Low: 0, Medium: 1, High: 2 };
  selectedDate: any;
  dateRange: DateRange<Date | null | undefined>;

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
    private cd: ChangeDetectorRef,
    private meetingService: MeetingService,
    private cdr: ChangeDetectorRef,
    private datePipe: DatePipe,
    private elementRef: ElementRef, //private dialogref: MatDialogRef<CreateTodoNewComponent>, //@Inject(MAT_DIALOG_DATA) public data: any,
    private uiState: UiStateService
  ) {
    this.initTenantUser();
    this.user$.updateSelectedExternalMemberAvatars([]);
    this.user$.$selectedExternalMemberAvatars.subscribe(
      (value: string[]) => (this.selectedExternalMemberAvatars = value)
    );

    this.store$
      .select(selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((comp) => {
        this.currentUser = comp?.user;
        this.companyUser = comp;
        if (comp) {
          this.userId = comp.UserId;
          this.store$.dispatch(
            SprintActions.fetchSprintTags({ TenantId: comp?.UserId })
          );
        }
      });
    this.created$ = this.actions$.pipe(ofType(TodoActions.addTodoSuccess));
    this.createdBulk$ = this.actions$.pipe(
      ofType(TodoActions.addBulkTodoSuccess)
    );
    this.hasError$ = this.actions$.pipe(ofType(TodoActions.addTodoFailure));

    this.createdUpdate$ = this.actions$.pipe(
      ofType(TodoActions.updateTodoSuccess)
    );
    this.hasErrorUpdate$ = this.actions$.pipe(
      ofType(TodoActions.updateTodoFailure)
    );

    this.notifier.$isLoading
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((loading) => (this.isLoading = loading));

    /* this.route$.queryParams.subscribe({
          next: param => {
            if(param['id']){
              this.openTodo(param['id'])
            }
          }
        }) */
    this.store$
      .select(ProjectActions.selectAllProjects)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((res) => {
        if (res) {
          let data = res.filter((r) => r != undefined);
          this.allProjects = data;
          // this.projects = data.reverse().slice(0, 9);
          this.projects = data.map((item) => ({
            id: item.Id,
            value: item.Name,
          }));
        }
      });

    this.store$
      .select(aiActions.selectAvatar)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((avatar: any) => {
        this.avatarCharacter = avatar;
      });

    this.updateProfileProperties(window.innerWidth);

    this.uiState.isFloatingChartOpen$.subscribe((val: boolean) => {
      this.isFloatingChartOpen = val;
    });

    const today = moment(normalizeTime(new Date()));
    this.dateRange = new DateRange(
      today.toDate(),
      today.add(30, 'minutes').toDate()
    );
  }

  openTodo(id: string) {
    this.todo$.updateTodoDetailCtrl(true);
    this.todo$.updateTodoDetailList({ selectedId: id, list: [] });
  }

  ngOnInit(): void {
    //this.fetchTenantTags();

    this.selectedDate = this.todo$.getSelectedDate();

    this.addNewRow();

    this.tour$.initialize(
      [
        {
          anchorId: 'add-todo',
          content: 'Create a new todo with or without a project',
          title: 'Add Todo',
          enableBackdrop: true,
          route: 'suite/pkg/project/todo-dashboard',
          popoverClass: 'custom-tour',
        },
        {
          anchorId: 'filter-todo',
          content: 'Filter Todos by the following filter',
          title: 'Filter Todo',
          enableBackdrop: true,
          route: 'suite/pkg/project/todo-dashboard',
          popoverClass: 'custom-tour',
          endBtnTitle: 'End',
        },
      ],
      {
        route: 'suite/pkg/project',
      }
    );
    let startTour = this.cookieService.get('tour');
    // if(startTour == '1') {
    //   this.cookieService.delete("tour")
    //   this.cookieService.set("tour", '2', 100)
    //   this.tour$.start()
    // }

    this.userTenantTeamMembers$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((e) => {
        this.team_members = e;
      });
    this.filteredTeamMembers = this.team_members || [];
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
    this.pageNumber = pageNo;
    this.fetchTodosByStatus(this.selectedTab);
  }

  fetchTenantTags() {
    this.actions$
      .pipe(ofType(SprintActions.fetchSprintTagsSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((res) => {
        let tags = res.tags.map((tag: SprintTag) => ({
          name: tag.TagName,
          value: tag.Id,
        }));
        this.todoTagsFromApi = tags;
        // if (!this.todoTagsFromApi.length) this.todoTagsFromApi = tags;
        // this.todoTagsFromApi = tags.filter((tg: any) =>
        //   this.todoTagsFromApi.find((t: any) => t.value == tg.value)
        // );
      });
  }

  add(event: MatChipInputEvent) {
    const value = (event.value || '').trim();
    // Add our fruit
    if (value) {
      // this.phones.push(event.value);
      this.saveTagToApi(event.value);
      this.todoTagsFromApi.push({ value: event.value });
    }
    // Clear the input value
    event.chipInput!.clear();
  }

  remove(fruit: any) {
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

  addSingle(event: MatChipInputEvent, index: number) {
    const value = (event.value || '').trim();

    if (value) {
      this.saveTagToApi(value);
      this.todos[index].tags = this.todos[index].tags || [];
      this.todos[index].tags.push({ value: value });
      this.todoTagsFromApi.push({ value: value });
    }

    event.chipInput!.clear();

    this.cdr.detectChanges(); // Use detectChanges instead of markForCheck
  }

  removeSingle(tag: any, index: number) {
    const tagIndex = this.todos[index].tags.indexOf(tag);

    if (tagIndex >= 0) {
      this.todos[index].tags.splice(tagIndex, 1);
    }

    this.cdr.markForCheck(); // Trigger change detection
  }

  editSingle(tag: any, event: MatChipEditedEvent, index: number) {
    const value = event.value.trim();

    if (!value) {
      this.removeSingle(tag, index);
      return;
    }

    const tagIndex = this.todos[index].tags.indexOf(tag);
    if (tagIndex >= 0) {
      this.todos[index].tags[tagIndex].value = value;
    }

    this.cdr.markForCheck(); // Trigger change detection
  }

  saveTagToApi(tagName: string) {
    let tenantId = this.companyUser.tenant.Id;
    let userId = this.companyUser.UserId;

    if (tenantId) {
      this.store$.dispatch(
        SprintActions.createSprintTag({
          TagName: tagName,
          TenantId: tenantId,
          UserId: userId,
        })
      );

      this.actions$
        .pipe(ofType(SprintActions.createSprintTagSuccess))
        .pipe(takeUntil(this.unsubscribe))
        .subscribe((res) => {
          this.fetchTenantTags();
        });
    }
  }

  validateForm() {
    if (!this.todoSummary) {
      this.toastr.warning('Enter Todo Summary', 'Form is Incomplete');
      return false;
    } else if (this.dateerror) {
      this.onDateChange();
      return false;
    } else if (this.todoSummary.split(/\s+/).length < 5) {
      this.toastr.warning(
        'Please enter at least 5 words in the To-do Summary.'
      );
      return false;
    } else return true;
  }

  fetchTodosByStatus(selectedTab: string) {
    if (this.selectedTab != selectedTab) {
      this.selectedTab = selectedTab;
      this.pageNumber = 1;
      this.pageSize = 5;
      this.totalResults = 0;
    }

    if (selectedTab == 'All') this.statusParam = '';
    else if (selectedTab == 'Todo') this.statusParam = 'Todo';
    else if (selectedTab == 'Overdue') this.statusParam = 'Overdue';
    else if (selectedTab == 'Completed') this.statusParam = 'Completed';
    else if (selectedTab == 'In-Progress') this.statusParam = 'InProgress';

    // this.store$.dispatch(TodoActions
    //   .fetchTodosByUserId({
    //     userId: this.currentUser['Id'],
    //     page: { pageNumber: this.pageNumber, pageSize: this.pageSize, statusParam: this.statusParam, app: 'Joble' }
    //   }))
    this.notifier.updateLoading(true);
    this.todo$
      .fetchTodosByUserId(this.currentUser.Id, {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        statusParam: this.statusParam,
        app: 'Joble',
      })
      .subscribe({
        next: (res) => {
          this.fectedTodos = [];
          this.notifier.updateLoading(false);
          if (res.ResponseCode == '200') {
            let result = res.Data;
            this.totalResults = result.TotalSize;
            if (result['Items']) {
              this.fectedTodos =
                this.selectedTab != 'In-Progress'
                  ? result['Items']
                  : result['Items'].filter(
                    (todo: TodoModel) =>
                      todo.TodoStatus != 'Todo' &&
                      todo.TodoStatus != 'OverDue' &&
                      todo.TodoStatus != 'Completed'
                  );
              this.fectedTodosOriginal =
                this.selectedTab != 'In-Progress'
                  ? result['Items']
                  : result['Items'].filter(
                    (todo: TodoModel) =>
                      todo.TodoStatus != 'Todo' &&
                      todo.TodoStatus != 'OverDue' &&
                      todo.TodoStatus != 'Completed'
                  );
            } else this.fectedTodos = [];
          }
        },
        error: (err) => {
          this.notifier.updateLoading(false);
        },
      });
  }

  goToCalendar() {
    this.router.navigate(['/suite/pkg/calendar'], {
      queryParams: { activeTab: 'calender' },
    });
  }

  recieveFiles(files: any) {
    if (files) {
      this.filesArray = Array.from(files);
      for (let index = 0; index < files.length; index++) {
        const file = files[index];
        this.base64Array.push(file);
      }
    }
  }

  initTenantUser(eve?: any) {
    if (eve == 'update') {
      this.statusParam = 'InProgress';
      this.selectedTab = 'In-Progress';
    }
    this.store$
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((comp: any) => {
        this.currentUser = comp.user;
        this.store$.dispatch(
          TodoActions.fetchTodosByUserId({
            userId: this.currentUser['Id'],
            page: {
              pageNumber: 1,
              pageSize: 100,
              statusParam: '',
              app: 'Joble',
            },
          })
        );
        this.fetchTodosByStatus(this.selectedTab);
        this.fetchTenantTags();
      });
  }

  searchTodo(key: string) {
    if (key) {
      this.fectedTodos = this.fectedTodos.filter(
        (e) =>
          e.TodoSummary.toLowerCase().includes(key.toLowerCase()) ||
          e.TodoId.toLowerCase().includes(key.toLowerCase())
      );
    } else this.fectedTodos = this.fectedTodosOriginal;
  }

  checkPerm(perm: string) {
    return this.permission$.isPermitted(perm);
  }

  showContent(tabNumber: number) {
    this.activeTab = tabNumber;
  }

  onDateChange(event?: any, index?: any, value?: string) {
    const selectedDate = this.datePipe.transform(event, 'MM/dd/yyyy');
    const currentDate = new Date();
    const formattedToday = this.datePipe.transform(currentDate, 'MM/dd/yyyy');

    // Check if selectedDate and formattedToday are valid strings
    if (selectedDate && formattedToday) {
      // Check if selected date is at least today for start date
      if (value === 'start') {
        if (new Date(selectedDate) < new Date(formattedToday)) {
          this.toastr.warning(
            'Start Date must at least be today',
            'Not Allowed'
          );
          return;
        }
        this.todos[index].startDate = selectedDate;
      }

      // Check if due date is ahead of start date
      if (value === 'due') {
        const startDate = this.todos[index].startDate;
        if (startDate && new Date(selectedDate) <= new Date(startDate)) {
          this.toastr.warning(
            'End/Due Date must be ahead of Start Date',
            'Invalid Timeline'
          );
          return;
        }
        this.todos[index].dueDate = selectedDate;
      }

      // Calculate and update project duration if both dates are valid
      if (this.todos[index].startDate && this.todos[index].dueDate) {
        const dateDiff = new DateHelper().dateDiff(
          this.todos[index].startDate,
          this.todos[index].dueDate
        );
        this.projectDuration = dateDiff;
      }
    }
  }

  tableDateChange(index: number, newDueDate: Date) {
    const todo = this.todos[index];
    todo.dueDate = newDueDate;

    // Strip time component for both current date and startDate
    const curDate = new Date();
    const curDateOnly = new Date(
      curDate.getFullYear(),
      curDate.getMonth(),
      curDate.getDate()
    );

    if (todo.time?.startDate) {
      const startDateOnly = new Date(
        todo.time.startDate.getFullYear(),
        todo.time.startDate.getMonth(),
        todo.time.startDate.getDate()
      );

      // Compare dates manually (startDate should be today or in the future)
      if (startDateOnly < curDateOnly) {
        this.toastr.warning('Start Date must at least be today', 'Not Allowed');
        return;
      }
    }

    // Proceed to check if dueDate is valid
    if (todo.time?.startDate && todo.dueDate) {
      const startDateOnly = new Date(
        todo.time.startDate.getFullYear(),
        todo.time.startDate.getMonth(),
        todo.time.startDate.getDate()
      );
      const dueDateOnly = new Date(
        todo.dueDate.getFullYear(),
        todo.dueDate.getMonth(),
        todo.dueDate.getDate()
      );

      // Ensure dueDate is after or on the same day as startDate
      if (dueDateOnly < startDateOnly) {
        this.toastr.warning(
          'End/Due Date must be ahead of Start Date',
          'Invalid Timeline'
        );
      } else {
        // Set project duration based on date difference
        const dateDiff = new DateHelper().dateDiff(startDateOnly, dueDateOnly);
        this.projectDuration = dateDiff;
      }
    }
  }

  fetchSprints(project: any) {
    this.selectedProject = project;
    if (project['id'])
      this.store$.dispatch(
        SprintActions.fetchSprintsByProjectId({ projectId: project['id'] })
      );
  }

  onSubmit() {
    let membersIds: string[] =
      this.selectedTeamMemberAvatars.map((a: IAvatar) => a.id) || [];
    let teamIds: string[] =
      this.selectedTeamsAvatars.map((a: IAvatar) => a.id) || [];
    let externalMember = [...this.selectedExternalMemberAvatars];

    let isValid = this.validateForm();

    if (isValid) {
      let todo: any = {
        TodoSummary: this.todoSummary,
        StartDateAndTime: this.startDate.toISOString(),
        EndTime: this.dueDate.toISOString(),
        DueDate: this.dueDate.toISOString(),
        Status: this.status,
        Priority: this.priority,
        TeamId: teamIds[0],
        //'SprintId': this.data.type == 'free' ? '' : this.data.sprintId,
        Application: 'Joble',
        IsMeasurable: false,
        UserId: this.currentUser?.Id || '',
      };

      const formData: FormData = new FormData();
      Object.keys(todo).forEach((k) => {
        formData.append(`${k}`, `${todo[k]}`);
      });

      if (this.todoDescription)
        formData.append('TodoDescription', this.todoDescription);
      /* membersIds.forEach(tag => { formData.append('MemberIds', tag || '') }) */
      externalMember.forEach((tag) => {
        formData.append('ExternalTeamMembers', tag || '');
      });
      this.todoTagsFromApi.forEach((tag) => {
        formData.append('TagIds', tag.name);
      });

      for (let i = 0; i < membersIds.length; i++) {
        formData.append('MemberIds', membersIds[i]);
      }
      for (let i = 0; i < this.filesArray.length; i++) {
        formData.append('UploadFile', this.filesArray[i]);
      }
      this.submitLoading = true;
      this.store$.dispatch(
        TodoActions.addTodo({ todo: formData, sprintId: 'test' })
      );
      this.created$.pipe(takeUntil(this.unsubscribe)).subscribe({
        next: ({ todo }) => {
          this.submitLoading = false;
          this.recentlyCreatedTodo = todo;
          this.toastr.info('Todo created successfully!', 'To-do Created!');
          this.store$.dispatch(
            TodoActions.fetchTodosByUserId({
              userId: this.currentUser['Id'],
              page: {
                pageNumber: 1,
                pageSize: 100,
                statusParam: '',
                app: 'Joble',
              },
            })
          );
          this.router.navigate(['/suite/pkg/project/todo-dashboard'], {
            replaceUrl: true,
          });
        },
      });

      this.hasError$.pipe(takeUntil(this.unsubscribe)).subscribe({
        next: (p) => {
          this.submitLoading = false;
          if (p.err.statusText === 'Unknown Error') {
            this.toastr.info('Todo created successfully!');
            this.router.navigate(['/suite/pkg/project/todo-dashboard'], {
              replaceUrl: true,
            });
          } else {
            this.toastr.error(
              p.err.error.ResponseMessage || p.err.error,
              'Failed to Create'
            );
          }
        },
      });
    }
  }
  openMembersDialog(index?: any) {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.width = '30%';
    // dialogConfig.maxWidth = '100%';
    dialogConfig.backdropClass = 'back-drop';
    dialogConfig.panelClass = 'custom-popup-child';
    dialogConfig.data = { userlist: this.userLists };
    this.dialog
      .open(AddTeamMembersComponent, dialogConfig)
      .afterClosed()
      .subscribe((el: any) => {
        if (el) {
          // this.dataList = el
          this.userLists = el;
          let avatar = this.userLists.map((data: any) => ({
            image: data.photoURL,
            id: data.Id,
            name: data.name,
          }));
          this.todos[index].selectedTeamMemberAvatars = avatar;
        }
      });
  }

  getFullDateWithTime(dateString: string): Date {
    const date = new Date(dateString);

    // Set the time to the current time
    const now = new Date();
    date.setHours(
      now.getHours(),
      now.getMinutes(),
      now.getSeconds(),
      now.getMilliseconds()
    );

    return date;
  }

  addNewRow() {
    const selectedDate: any = this.getFullDateWithTime(this.selectedDate);
    const startDate = this.todos.length > 0 ? moment(this.todos[this.todos.length - 1].dueDate).toDate() : normalizeTime(selectedDate, this.normalizeTimeMark); // Normalize to nearest 30 minutes
    const dueDate = moment(startDate).add(1, 'h').toDate()
    // 1 hour ahead, rounded to 30 mins
    const newTodo: ITodo = {
      title: '',
      summary: '',
      description: '',
      assignTo: [],
      tags: [],
      priority: '',
      startDate: startDate,
      dueDate: dueDate,
      isDropdownOpen: false,
      time: { startDate: startDate, endDate: dueDate },
      selectedTeamMemberAvatars: [],
    };

    this.todos.push(newTodo);
    this.cdr.detectChanges();
  }

  toggleAMPM(todo: ITodo) {
    todo.isAM = !todo.isAM;
  }

  downloadTemplate(): void {
    const csvContent = this.generateCSVContent();
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'todo_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  generateCSVContent(): string {
    const headers = [
      'Todo Title',
      'Todo Description',
      'Assignee Email',
      'Tags',
      'Priority',
      'Duration',
      'Start Date and Time',
      'Due Date and Time',
    ];
    const exampleRow = [
      'Sample Todo Tile',
      'This is a sample for the bulk CSV file',
      'example@email.com',
      'Documentation',
      'High',
      '2 hours',
      'dd/mm/yy',
      'dd/mm/yy',
    ];
    return [headers.join(','), exampleRow.join(',')].join('\n') + '\n';
  }

  formatValue(value: any): string {
    if (
      typeof value === 'object' &&
      value !== null &&
      'startDate' in value &&
      'endDate' in value
    ) {
      return `${value.startDate} - ${value.endDate}`;
    }
    return value ? value.toString() : '';
  }
  processCsv(csvData: string): void {
    const lines = csvData.split('\n');
    const result = [];
    const headers = lines[0].split(',');

    for (let i = 1; i < lines.length; i++) {
      const obj: any = {};
      const currentline = lines[i].split(',');

      for (let j = 0; j < headers.length; j++) {
        obj[headers[j].trim()] = currentline[j].trim();
      }

      result.push(obj);
    }
  }

  importFile(): void {
    if (this.selectedFile) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });

        // Assuming the CSV data is in the first sheet
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        // Convert the sheet to JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        // Validate the format of the CSV
        //if (this.validateCSVFormat(jsonData)) {
        this.processData(jsonData);
        //} else {
        //this.fileSizeError = 'Invalid CSV format. Please use the provided template.';
        //this.toastr.warning('Invalid CSV format. Please use the provided template.');
        //}
      };
      reader.readAsArrayBuffer(this.selectedFile);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      const file = input.files[0];

      // Validate file type
      if (!file.name.endsWith('.csv') && !file.name.endsWith('.xlsx')) {
        this.toastr.warning(
          'Invalid file type. Please upload a CSV or Excel file.'
        );
        return; // Stop further processing
      }

      // Validate file size (e.g., max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.fileSizeError = 'File size exceeds 5MB limit.';
        this.toastr.warning('File size exceeds 5MB limit.');
        return;
      }

      this.fileSizeError = null;

      const reader = new FileReader();

      reader.onload = (e: any) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });

        // Assume first sheet contains the data
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        // Convert sheet to JSON
        const jsonData: any = XLSX.utils.sheet_to_json(sheet, { header: 1 });

        // Validate headers
        const headers = jsonData[0];
        if (!this.validateHeaders(headers)) {
          this.toastr.warning(
            'Invalid file headers, please download the sample file.'
          );
          return;
        }

        // Map data to ITodo objects
        this.todos = this.mapToTodos(jsonData);
        console.log(this.todos, 'our todo');

        // Resize all textareas to fit their content
        setTimeout(() => this.resizeAllTextareasAfterCSVUpload(), 0);
      };

      reader.readAsArrayBuffer(file);

      input.value = '';
    }
  }

  validateHeaders(headers: string[]): boolean {
    const requiredHeaders = [
      'Todo Title',
      'Todo Description',
      'Assignee Email',
      'Tags',
      'Priority',
      'Duration',
      'Start Date and Time',
      'Due Date and Time',
    ];

    // Check if headers match exactly
    return (
      headers &&
      headers.length === requiredHeaders.length &&
      headers.every((header, index) => header.trim() === requiredHeaders[index])
    );
  }

  mapToTodos(data: any[][]): ITodo[] {
    // Assume first row contains headers and start mapping from the second row
    const headers = data[0];
    const rows = data.slice(1);

    return rows
      .filter((row) =>
        row.some((cell) => cell && cell.toString().trim() !== '')
      ) // Filter out empty rows
      .map((row) => {
        let startDate = this.convertExcelDate(row[6]);
        let dueDate = this.convertExcelDate(row[7]);

        // Check if startDate and dueDate are the same
        if (startDate && dueDate && startDate.getTime() === dueDate.getTime()) {
          dueDate = new Date(dueDate.getTime() + 60 * 60 * 1000); // Add 1 hour
        }

        return {
          title: row[0] || '',
          description: row[1] || '',
          assignTo: row[2] || null,
          tags: row[3] ? this.getTagIds(row[3].split(',')) : [],
          priority: row[4] || '',
          duration: this.parseDuration(row[5]),
          startDate,
          dueDate,
          selectedTeamMemberAvatars: [this.mapTeamMemeberFromCsvFile(row[2])],
        };
      });
  }

  alltags: string[] = [];

  getTagIds(tags: Array<string>) {
    let idTags: any = [];

    tags.map((t: string) => {
      console.log(t, this.todoTagsFromApi);

      let exist = this.todoTagsFromApi.find(
        (ta) => ta.name.toLowerCase() == t.toLowerCase()
      );
      if (!this.alltags.includes(t)) {
        this.alltags.push(t);
      }
      console.log(exist);

      if (exist) {
        idTags.push({ name: exist.name, value: exist.value, selected: true });
      } else {
        if (!this.alltags.includes(t)) this.saveTagToApi(t);
        idTags.push({ name: t, value: '', selected: true });
      }
    });
    console.log(idTags);
    return idTags;
  }

  mapTeamMemeberFromCsvFile(teamMember: string): any {
    if (teamMember) {
      const assignee = (this.team_members || []).find((member) =>
        member.email.toLowerCase().includes(teamMember.toLowerCase())
      );
      return assignee;
    }
    return null;
  }

  convertExcelDate(serialDate: number): Date | null {
    if (!serialDate) return null;

    // Excel serial date starts from Jan 1, 1900 (adjust for leap year issue)
    const excelStartDate = new Date(1900, 0, 1);
    let convertedDate = new Date(
      excelStartDate.getTime() + (serialDate - 2) * 24 * 60 * 60 * 1000
    );

    // Get current time at the moment of file upload
    const now = new Date();
    convertedDate.setHours(now.getHours(), now.getMinutes(), now.getSeconds());

    // Normalize to the nearest 30-minute mark
    return normalizeTime(convertedDate, 30);
  }

  parseDuration(durationString: string): { hours: number; minutes: number } {
    const duration = { hours: 0, minutes: 0 };

    if (!durationString) {
      return duration;
    }

    // Use regular expressions to extract hours and minutes
    const hoursMatch = durationString.match(/(\d+)\s*hour/); // Matches "4 hours" or "1 hour"
    const minutesMatch = durationString.match(/(\d+)\s*minute/); // Matches "30 minutes"

    // Parse and assign hours if match is found
    if (hoursMatch) {
      duration.hours = parseInt(hoursMatch[1], 10); // Extract the number before "hour"
    }

    // Parse and assign minutes if match is found
    if (minutesMatch) {
      duration.minutes = parseInt(minutesMatch[1], 10); // Extract the number before "minute"
    }

    return duration;
  }

  validateCSVFormat(data: any[]): boolean {
    if (data.length === 0) return false;

    const expectedHeaders = [
      'Time (MM/DD/YY - MM/DD/YY)',
      'To-do Summary',
      'To-do Description',
      'Assign To',
    ];
    const headers = Object.keys(data[0]);

    if (headers.length !== expectedHeaders.length) {
      return false;
    }

    for (let i = 0; i < expectedHeaders.length; i++) {
      if (headers[i] !== expectedHeaders[i]) {
        return false;
      }
    }

    return true;
  }

  processData(data: any[]): void {
    if (data.length < 2) {
      this.toastr.warning('CSV file is empty or has no data rows.');
      return;
    }

    const expectedHeaders = [
      'Time (MM/DD/YY - MM/DD/YY)',
      'To-do Summary',
      'To-do Description',
      'Assign To',
    ];
    const headers = data[0];

    if (
      headers.length !== expectedHeaders.length ||
      !headers.every(
        (header: string, index: number) => header === expectedHeaders[index]
      )
    ) {
      this.toastr.warning(
        'Invalid CSV format. Please use the provided template.'
      );
      return;
    }

    const rows = data.slice(1);
    this.todos = rows.map((row: any) => {
      const timeArray = row[0].split('-').map((date: any) => date.trim()); // Split and trim start date and end date
      const startDate = moment(timeArray[0], 'MM/DD/YYYY').toDate(); // Convert start date to Date object
      const endDate = moment(timeArray[1], 'MM/DD/YYYY').toDate();

      return {
        time: {
          startDate: startDate,
          endDate: endDate,
        },
        title: 'Untitled Task',
        summary: row[1].trim(),
        description: row[2].trim(),
        assignTo: row[3].trim(),
        priority: 'Normal', // Default priority
        tags: [],
        startDate: startDate,
        dueDate: endDate,
        isDropdownOpen: false,
        selectedTeamMemberAvatars: [],
        isAM: row[0].toLowerCase().includes('am'),
      };
    });

    //this.cd.detectChanges(); // Force change detection
    this.toastr.success('CSV file imported successfully!');
  }

  removeTodoItem(index: number) {
    this.todos.splice(index, 1);
  }

  convertToISOFormat(dateString: string): string {
    const isoFormatRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/;
    if (isoFormatRegex.test(dateString)) {
      return dateString;
    }

    const date = new Date(dateString);

    // Format the date to YYYY-MM-DDTHH:mm:ss
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  }

  // createBulkTodo() {

  //   // Validate each todo item before proceeding
  //   for (const todoItem of this.todos) {
  //     todoItem.isInvalid = {
  //       title: false,
  //       priority: false,
  //       duration: false,
  //       startDate: false,
  //       dueDate: false,
  //     };

  //     if (!todoItem.title) {
  //       this.toastr.warning('To-do title is required!');
  //       todoItem.isInvalid.title = true;
  //       this.isTodoCreating = false;
  //       return; // Stop execution if validation fails
  //     }
  //     if (!todoItem.priority) {
  //       this.toastr.warning('Priority is required!');
  //       todoItem.isInvalid.priority = true;
  //       this.isTodoCreating = false;
  //       return;
  //     }
  //     if (!todoItem.duration) {
  //       this.toastr.warning('Duration is required!');
  //       todoItem.isInvalid.duration = true;
  //       this.isTodoCreating = false;
  //       return;
  //     }
  //     if (!todoItem.startDate) {
  //       this.toastr.warning('Start date is required!');
  //       todoItem.isInvalid.startDate = true;
  //       this.isTodoCreating = false;
  //       return;
  //     }
  //     if (!todoItem.dueDate) {
  //       this.toastr.warning('Due date is required!');
  //       todoItem.isInvalid.dueDate = true;
  //       this.isTodoCreating = false;
  //       return;
  //     }
  //     if (new Date(todoItem.startDate) > new Date(todoItem.dueDate)) {
  //       this.toastr.warning(
  //         'Start date cannot be later than due date!',
  //       );
  //       todoItem.isInvalid.startDate = true;
  //       todoItem.isInvalid.dueDate = true;
  //       this.isTodoCreating = false;
  //       return;
  //     }
  //   }

  //   const todoDetails = this.todos.map((todoItem) => {
  //     todoItem.startDate = this.convertToISOFormat(todoItem.startDate);
  //     todoItem.dueDate = this.convertToISOFormat(todoItem.dueDate);

  //     let bulkTodoStartDate: Date;
  //     let bulkTodoEndDate: Date;

  //     bulkTodoStartDate = moment(todoItem.startDate).toDate();
  //     bulkTodoEndDate = moment(todoItem.dueDate).toDate();

  //     const startDateString = String(todoItem.startDate);
  //     const dueDateString = String(todoItem.dueDate);

  //     if(this.checkDate(startDateString, dueDateString)){
  //       this.toastr.warning('End date cannot be before Start Date for todo' + todoItem.title, 'Date Error');
  //       return
  //     }

  //     const assignedToArray: string[] = todoItem.selectedTeamMemberAvatars.map(
  //       (teamMember) => teamMember?.id
  //     );

  //       // Format dates as ISO strings but preserve the original time
  //     let formattedStartDate = moment(bulkTodoStartDate).format('YYYY-MM-DDTHH:mm:ss');
  //     let formattedDueDate = moment(bulkTodoEndDate).format('YYYY-MM-DDTHH:mm:ss');

  //     // Additional check: If the dates are the same and times are also the same, add 1 hour to dueDate
  //     if (
  //       moment(bulkTodoStartDate).isSame(moment(bulkTodoEndDate), 'day') && // Same day
  //       moment(bulkTodoStartDate).isSame(moment(bulkTodoEndDate), 'minute') // Same time
  //     ) {
  //       bulkTodoEndDate = moment(bulkTodoEndDate).add(1, 'hour').toDate();
  //       formattedDueDate = moment(bulkTodoEndDate).format('YYYY-MM-DDTHH:mm:ss'); // Update the formatted dueDate
  //     }

  //     let uploadedTags: any = []
  //     todoItem.tags.map(t => {
  //       let tag = this.todoTagsFromApi.find((tag) => tag?.name.toLowerCase() == t?.name.toLowerCase())
  //       if(tag) uploadedTags.push(tag)
  //     })

  //     return {
  //       TodoSummary: todoItem.title,
  //       StartDateAndTime: formattedStartDate,
  //       DueDate: formattedDueDate,
  //       Status: this.status,
  //       Priority: this.priorityMap[todoItem.priority] ?? 0,
  //       TodoDescription: todoItem.description,
  //       AssignedTo: Array.isArray(assignedToArray) && assignedToArray.every(item => item != null) ? assignedToArray : [],
  //       TagIds: uploadedTags.map((t: any) => t.value),
  //       TimeEstimate: `${todoItem.duration?.hours}h ${todoItem.duration?.minutes}m`
  //     };
  //   });

  //   const payload = {
  //     UserId: this.currentUser?.Id || '',
  //     TodoDetails: todoDetails,
  //   };

  //   console.log(payload, 'todos to send payload'); return
  //   this.isTodoCreating = true;

  //   // Dispatch the action with the JSON payload
  //   this.store$.dispatch(
  //     TodoActions.addBulkTodo({
  //       todo: payload,
  //       userId: this.currentUser?.Id || '',
  //     })
  //   );
  //   this.createdBulk$.pipe(takeUntil(this.unsubscribe)).subscribe({
  //     next: ({ todo }) => {
  //       this.isTodoCreating = false;
  //       this.submitLoading = false;
  //       this.recentlyCreatedTodo = todo;
  //       this.toastr.success('To-do(s) created successfully!');
  //       this.router.navigate(['/suite/pkg/project/todo-dashboard'], {
  //         replaceUrl: true,
  //       });
  //     },
  //   });
  //   this.hasError$.pipe(takeUntil(this.unsubscribe)).subscribe({
  //     next: (p) => {
  //       this.isTodoCreating = false;
  //       this.submitLoading = false;
  //       this.toastr.error(
  //         p.err.error.ResponseMessage || p.err.error,
  //         'Failed to Create'
  //       );
  //     },
  //   });
  // }

  createBulkTodo() {
    // this.isTodoCreating = true;

    // Collect all missing fields to show a consolidated warning
    let missingFields: string[] = [];

    // Validate each todo item before proceeding
    this.todos.forEach((todoItem: any) => {
      todoItem.isInvalid = {
        title: !todoItem.title,
        priority: !todoItem.priority,
        duration: !todoItem.duration,
        startDate: !todoItem.startDate,
        dueDate: !todoItem.dueDate,
      };

      if (todoItem.isInvalid.title) missingFields.push('Title');
      if (todoItem.isInvalid.priority) missingFields.push('Priority');
      if (todoItem.isInvalid.duration) missingFields.push('Duration');
      if (todoItem.isInvalid.startDate) missingFields.push('Start Date');
      if (todoItem.isInvalid.dueDate) missingFields.push('Due Date');

      if (
        todoItem.startDate &&
        todoItem.dueDate &&
        new Date(todoItem.startDate) > new Date(todoItem.dueDate)
      ) {
        this.toastr.warning('Start date cannot be later than due date!');
        todoItem.isInvalid.startDate = true;
        todoItem.isInvalid.dueDate = true;
      }
    });

    if (missingFields.length > 0) {
      this.toastr.warning(
        `Please fill out the following fields: ${[
          ...new Set(missingFields),
        ].join(', ')}`
      );
      this.isTodoCreating = false;
      return;
    }

    const todoDetails = this.todos.map((todoItem: any) => {
      todoItem.startDate = this.convertToISOFormat(todoItem.startDate);
      todoItem.dueDate = this.convertToISOFormat(todoItem.dueDate);

      let bulkTodoStartDate = moment(todoItem.startDate).toDate();
      let bulkTodoEndDate = moment(todoItem.dueDate).toDate();

      if (this.checkDate(todoItem.startDate, todoItem.dueDate)) {
        this.toastr.warning(
          'End date cannot be before Start Date for ' + todoItem.title,
          'Date Error'
        );
        return;
      }

      const assignedToArray: string[] = todoItem.selectedTeamMemberAvatars.map(
        (teamMember: any) => teamMember?.id
      );

      let formattedStartDate = moment(bulkTodoStartDate).format(
        'YYYY-MM-DDTHH:mm:ss'
      );
      let formattedDueDate = moment(bulkTodoEndDate).format(
        'YYYY-MM-DDTHH:mm:ss'
      );

      if (
        moment(bulkTodoStartDate).isSame(moment(bulkTodoEndDate), 'day') &&
        moment(bulkTodoStartDate).isSame(moment(bulkTodoEndDate), 'minute')
      ) {
        bulkTodoEndDate = moment(bulkTodoEndDate).add(1, 'hour').toDate();
        formattedDueDate = moment(bulkTodoEndDate).format(
          'YYYY-MM-DDTHH:mm:ss'
        );
      }

      let uploadedTags: any = [];
      todoItem.tags.map((t: any) => {
        let tag = this.todoTagsFromApi.find(
          (tag) => tag?.name.toLowerCase() === t?.name.toLowerCase()
        );
        if (tag) uploadedTags.push(tag);
      });

      return {
        TodoSummary: todoItem.title,
        StartDateAndTime: formattedStartDate,
        DueDate: formattedDueDate,
        Status: this.status,
        Priority: this.priorityMap[todoItem.priority] ?? 0,
        TodoDescription: todoItem.description,
        AssignedTo:
          Array.isArray(assignedToArray) &&
            assignedToArray.every((item) => item != null)
            ? assignedToArray
            : [],
        TagIds: uploadedTags.map((t: any) => t.value),
        TimeEstimate: `${todoItem.duration?.hours}h ${todoItem.duration?.minutes}m`,
      };
    });

    const payload = {
      UserId: this.currentUser?.Id || '',
      TodoDetails: todoDetails.filter(Boolean),
    };

    if (payload.TodoDetails.length === 0) {
      this.isTodoCreating = false;
      return;
    }

    // console.log(payload, 'todos to send payload'); return
    this.isTodoCreating = true;

    this.store$.dispatch(
      TodoActions.addBulkTodo({
        todo: payload,
        userId: this.currentUser?.Id || '',
      })
    );

    this.createdBulk$.pipe(takeUntil(this.unsubscribe)).subscribe({
      next: ({ todo }) => {
        this.isTodoCreating = false;
        this.submitLoading = false;
        this.recentlyCreatedTodo = todo;
        this.toastr.success('To-do(s) created successfully!');
        this.router.navigate(['/suite/pkg/project/todo-dashboard'], {
          replaceUrl: true,
        });
      },
    });

    this.hasError$.pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (p) => {
        this.isTodoCreating = false;
        this.submitLoading = false;
        this.toastr.error(
          p.err.error.ResponseMessage || p.err.error,
          'Failed to Create'
        );
      },
    });
  }

  onImageError(event: any) {
    event.target.src = 'assets/icons/ai_onboarding.png'; // Fallback image
  }

  onTimeChange(cntrlKey: string) {
    // if (cntrlKey == 'start' && this.startTime && this.startDate) {
    //   this.startDate = new Date (this.startDate.setTime(this.startTime.getTime()))
    // }

    // if (cntrlKey == 'end' && this.dueTime && this.dueDate) {
    //   this.dueDate = new Date (this.dueDate.setTime(this.dueTime.getTime()))
    // }

    // Run for duration computation
    this.onDateChange();
  }

  updateData(val: any, ctrlKey: string) {
    if (val.id) {
      //this.updateFormValue('meetingNotificatonTime', val.id);
      //this.updateMeetingNotificationFormValue(val.id);
      return;
    }
    //this.menuTrigger.openMenu();
    return;
  }

  openSelect(index: number) {
    this.todos[index].isDropdownOpen = true; // Open the dropdown for the specific todo
    setTimeout(() => {
      this.searchTerm = '';
      //this.assignSelect.open();
    });
  }

  onSelectChange(index: number) {
    const selectedEmails = this.todos[index].assignTo.map(
      (member: any) => member.email
    );

    if (this.team_members) {
      const selectedUsers = this.team_members.filter((member) =>
        selectedEmails.includes(member.email)
      );
      this.transformSelectedUserToAvatar(selectedUsers, index);
    }
  }

  transformSelectedUserToAvatar(
    selectedUsers: MeetingTeamMember[],
    index: number
  ) {
    if (!selectedUsers?.length) return;

    this.todos[index].selectedTeamMemberAvatars = selectedUsers.map((user) => {
      const initials = user.name
        .split(' ')
        .map((part) => part.charAt(0))
        .join('')
        .toUpperCase();

      return {
        image: user.image || '',
        id: user.email,
        name: user.name,
        initials: initials,
      } as IAvatar;
    });

    this.cdr.markForCheck();
  }

  onDropdownClosed(index: number) {
    this.todos[index].isDropdownOpen = false;
    this.searchTerm = '';
    this.filteredTeamMembers = this.team_members || [];
  }

  onPriorityClosed(todo: ITodo) {
    todo.isPriorityDropdownOpen = false;
  }

  toggleDropdown(todo: any) {
    todo.isDropdownOpen = !todo.isDropdownOpen;
  }

  selectPriority(event: any, index: number) {
    this.todos[index].priority = event.name;
    setTimeout(() => {
      this.todos[index].isPriorityDropdownOpen = false;
    }, 50);
  }

  getPriorityClass(priority: string) {
    switch (priority) {
      case 'Low':
        return 'low-priority';
      case 'Medium':
        return 'medium-priority';
      case 'High':
        return 'high-priority';
      default:
        return '';
    }
  }

  getPriorityFlagColor(priority: string): string {
    switch (priority) {
      case 'Low':
        return '#73D13D';
      case 'Medium':
        return '#FFA940';
      case 'High':
        return '#E92C2C';
      default:
        return '#6B7280';
    }
  }

  getFlagIcon(priority: string): string {
    switch (priority) {
      case 'High':
        return 'assets/icons/flag-high.svg';
      case 'Medium':
        return 'assets/icons/flag-medium.svg';
      case 'Low':
        return 'assets/icons/flag.svg';
      default:
        return 'assets/icons/flag.svg';
    }
  }
  openPriorityDropdown(todo: ITodo) {
    this.todos.forEach((t) => (t.isPriorityDropdownOpen = false));
    this.todos.forEach((t) => (t.openTag = false));
    this.todos.forEach((t) => (t.showTimeEstimate = false));
    this.todos.forEach((t) => (t.showAssigneeComponent = false));

    setTimeout(() => {
      todo.isPriorityDropdownOpen = true;
    });
  }

  addTag(event: MatChipInputEvent, todoIndex: number): void {
    const value = (event.value || '').trim();
    if (value) {
      this.todos[todoIndex].tags.push({ value: value });
      this.cdr.detectChanges();
    }
    event.chipInput!.clear();
  }

  removeTag(tag: { value: string }, todoIndex: number): void {
    const index = this.todos[todoIndex].tags.indexOf(tag);
    if (index >= 0) {
      this.todos[todoIndex].tags.splice(index, 1);
      this.cdr.detectChanges();
    }
  }

  trackByFn(index: number, item: any): number {
    return index;
  }

  trackByTag(index: number, tag: { value: string }): string {
    return tag.value;
  }

  filterMembers() {
    if (this.searchTerm) {
      this.filteredTeamMembers = (this.team_members || []).filter(
        (member) =>
          member.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
          member.email.toLowerCase().includes(this.searchTerm.toLowerCase())
      );
    } else {
      this.filteredTeamMembers = this.team_members || [];
    }
  }

  getSelectedNames(index: number): string {
    if (!this.todos[index]) {
      return '';
    }

    if (!this.team_members?.length) {
      return '';
    }

    const selectedMembers = this.team_members
      .filter((member) => this.todos[index].assignTo?.includes(member.email))
      .map((member) => member.name);

    if (selectedMembers.length <= 2) {
      return selectedMembers.join(', ');
    } else {
      return `${selectedMembers.length} members selected`;
    }
  }

  isMultipleAssignees(index: number): boolean {
    return (
      !!this.todos[index]?.assignTo && this.todos[index].assignTo!.length > 1
    );
  }

  getAssigneeAvatar(member: any): string {
    return member?.photoURL || 'assets/icons/profile-circle.svg';
  }

  getAssigneeName(member: any): string {
    return member?.name || 'Unknown User';
  }

  autoResize(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    textarea.style.height = 'auto'; // Reset height
    textarea.style.height = `${textarea.scrollHeight}px`; // Set to scroll height
  }

  showTimeEstimate(index: any, event: MouseEvent) {
    event.stopPropagation();
    this.todos.forEach((t) => (t.showTimeEstimate = false));
    this.todos.forEach((t) => (t.openTag = false));
    this.todos.forEach((t) => (t.showAssigneeComponent = false));
    this.todos.forEach((t) => (t.isPriorityDropdownOpen = false));
    this.todos[index].showTimeEstimate = true;
  }
  onTimeEstimateChange(hours: number, index?: any) {
    // this.todos[index].showTimeEstimate = false;
    // Convert hours to the appropriate display format, e.g., "2w" for 80 hours
    //this.displayedTime = this.formatHoursToDisplay(hours);
    //this.showTimeEstimateComponent = false; // Hide the app-custom-time-estimate component
  }

  private formatHoursToDisplay(hours: number): string {
    // Custom function to convert hours to "2w", "3d", etc.
    if (hours >= 40) {
      return `${Math.floor(hours / 40)}w`; // For weeks
    } else if (hours >= 8) {
      return `${Math.floor(hours / 8)}d`; // For days
    } else {
      return `${hours}h`; // For hours
    }
  }

  onTimeEstimateFinalized(event: any, index?: any) {
    // Set the finalized time and hide the component
    this.todos[index].duration = event;
    setTimeout(() => {
      this.todos[index].showTimeEstimate = false;
    });

    const h = this.todos[index].duration?.hours || 1
    const m = this.todos[index].duration?.minutes || 0
    this.todos[index].dueDate = moment(this.todos[index].startDate).add(h, 'h').add(m, 'm');

    this.getSuggestedTime(index);
  }

  removeTagByIndex(todo: any, index: number) {
    todo.splice(index, 1);
  }

  showAssignee(index: any) {
    this.todos.forEach((t) => (t.showAssigneeComponent = false));
    this.todos.forEach((t) => (t.isPriorityDropdownOpen = false));
    this.todos.forEach((t) => (t.openTag = false));
    this.todos.forEach((t) => (t.showTimeEstimate = false));
    setTimeout(() => {
      this.todos[index].showAssigneeComponent = true;
    });
  }

  selectMember(event: any, index: any) {
    this.todos[index].selectedTeamMemberAvatars = [];

    event.map((item: any) => {
      let avatar: IAvatar = {
        image: item.profilePicURL,
        id: item.id,
        name: item.fullName,
        email: item.email,
      };

      this.todos[index].selectedTeamMemberAvatars.push(avatar);
    })

    // setTimeout(() => {
    //   this.todos[index].showAssigneeComponent = false;
    // }, 50);
    this.getSuggestedTime(index);
  }

  suggestedTime: any;

  getSuggestedTime(index: number) {
    let load = {
      AssigneeUserId: this.todos[index].selectedTeamMemberAvatars[0].id,
      Date: new Date(),
      Duration: `${this.todos[index].duration?.hours}h ${this.todos[index].duration?.minutes}m`,
    };
    this.todo$.getSuggestedTodoTime(load).subscribe({
      next: (res) => {
        this.todos[index].suggestedTime = res.Data;
      },
    });
  }

  setSuggested(index: number) {
    this.todos[index].startDate =
      this.todos[index].suggestedTime.SuggestedStartTime;
    this.todos[index].dueDate =
      this.todos[index].suggestedTime.SuggestedEndTime;

    this.todos[index].suggestedTime = null;
  }

  tagText: string = '';

  onTagEnter(event: any, index: any) {
    this.todos[index].tags.push(event);
    this.tagInputText = null;
    this.todos[index].tagText = '';
  }

  onEditTagEnter(event: any, todoIndex: any) {
    const value = event;
    const index = this.todos[todoIndex].tags.indexOf(this.tagInputText);
    if (index >= 0) {
      if (value) {
        this.todos[todoIndex].tags[index] = value;
      } else {
        this.todos[todoIndex].tags.splice(index, 1);
      }
    }
    this.todos[todoIndex].editingTag = false;
    this.cdr.detectChanges();
  }

  openTagComponent(index: any, event: MouseEvent) {
    event.stopPropagation(); // Prevent the click event from bubbling up
    this.todos.forEach((t) => (t.openTag = false));
    this.todos.forEach((t) => (t.showTimeEstimate = false));
    this.todos.forEach((t) => (t.showAssigneeComponent = false));
    this.todos[index].openTag = true;
  }

  openEditTag(todoIndex: any, tag: string, tagIndex: any, event: MouseEvent) {
    this.tagInputText = tag;
    this.todos[todoIndex].editingTag = true;
    this.openTagComponent(todoIndex, event);
  }

  closeTag(index: any, event?: any) {
    setTimeout(() => {
      this.todos[index].openTag = false;
      this.tagInputText = null;
    });
  }

  closeAssigneeComponent(index: any, event?: any) {
    setTimeout(() => {
      this.todos[index].showAssigneeComponent = false;
    });
  }

  updateDateTimeValue(value: number) {
    this.currentDateValue = value;
  }

  setStartandDueDate(event: any, index: any) {

    const isoFormat = 'YYYY-MM-DDTHH:mm:ss';
    const startDate = event ? moment(event).format(isoFormat) : '';
    // const dueDate = event.end ? moment(event.end).format(isoFormat) : '';
    this.todos[index].startDate = startDate;
    // `${this.todos[index].duration?.hours}h ${this.todos[index].duration?.minutes}m`
    const h = this.todos[index].duration?.hours || 1
    const m = this.todos[index].duration?.minutes || 0

    this.todos[index].dueDate = moment(startDate).add(h, 'h').add(m, 'm');

    this.todos[index].suggestedTime = null;

    if (this.checkDate(startDate, this.todos[index].dueDate)) {
      this.toastr.warning('End date cannot be before Start Date', 'Date Error');
      return;
    }
  }

  checkDate(start: string, dueDate: string) {
    return moment(start || new Date()).isAfter(dueDate || new Date());
  }

  getStartandDueDateRange(startDate: string, dueDate: string) {
    return new DateRange(
      startDate ? new Date(startDate) : null,
      dueDate ? new Date(dueDate) : null
    );
  }

  closeTimeEstimate(index: any, event?: any) {
    setTimeout(() => {
      this.todos[index].showTimeEstimate = false;
    });
  }

  // Listen to window resize event
  @HostListener('window:resize', ['$event'])
  onResize(event: Event): void {
    const screenWidth = (event.target as Window).innerWidth;
    this.updateProfileProperties(screenWidth);
  }

  // Method to update the properties based on screen width
  private updateProfileProperties(screenWidth: number): void {
    if (screenWidth <= 1050) {
      // Small screens
      this.assigneeProfileHeight = 20;
      this.assigneeProfileWidth = 20;
      this.assigneeProfileFontSize = 8;
    } else if (screenWidth <= 1200) {
      // Medium screens
      this.assigneeProfileHeight = 25;
      this.assigneeProfileWidth = 25;
      this.assigneeProfileFontSize = 10;
    } else {
      // Large screens
      this.assigneeProfileHeight = 30;
      this.assigneeProfileWidth = 30;
      this.assigneeProfileFontSize = 12;
    }
  }

  resizeAllTextareasAfterCSVUpload(): void {
    // Query all textareas in the DOM
    const textareas = document.querySelectorAll('textarea');

    textareas.forEach((textarea) => {
      textarea.style.height = 'auto'; // Reset height
      textarea.style.height = `${textarea.scrollHeight}px`; // Adjust height to content
    });
  }

  addaTag: string = '';

  pressEnter(et: KeyboardEvent, tag: any) {
    if (tag?.length && et.key == 'Enter') {
      this.addaTag = tag;
    }
  }

  closePriorityComponent(index: any, event?: any) {
    setTimeout(() => {
      this.todos[index].isPriorityDropdownOpen = false;
    });
  }

  // capitalizeFirstLetters(event: any, index: number) {
  //   const inputValue = event.target.value;

  //   // Capitalize the first letter of each word
  //   const capitalizedValue = inputValue
  //     .split(' ')
  //     .map((word: any) => word.charAt(0).toUpperCase() + word.substring(1))
  //     .join(' ');

  //   // Update the corresponding todo title
  //   this.todos[index].title = capitalizedValue;
  // }

  capitalizeFirstLetter(event: any, field: keyof ITodo, index: number) {
    const inputValue = event.target.value;

    const capitalizedValue =
      inputValue.charAt(0).toUpperCase() + inputValue.slice(1);
    if (field !== 'tagText') {
      this.todos[index][field] = capitalizedValue;
    } else {
      this.todos[index].tagText = capitalizedValue;
    }
  }
}
