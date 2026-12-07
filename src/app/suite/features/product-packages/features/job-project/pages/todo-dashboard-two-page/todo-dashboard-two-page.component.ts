import {
  Component,
  OnDestroy,
  HostListener,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { environment } from 'src/environments/environments';
// NGRX
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import * as TodoActions from '@store/todo.store';
import * as AuthActions from '@store/auth.store';
// RXJS
import { Observable, Subject, Subscription, takeUntil } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { TodoModel } from 'src/app/suite/features/shared/models/project/todo.model';
import { Update } from '@ngrx/entity';
import { PermissionLists } from 'src/app/suite/features/shared/models/permissions.enum';
import { PermissionsService } from 'src/app/suite/features/shared/services/permissions.service';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import { TourService } from 'ngx-ui-tour-md-menu';
import { CookieService } from 'ngx-cookie-service';

import * as moment from 'moment';

@Component({
  selector: 'app-todo-dashboard-two-page',
  templateUrl: './todo-dashboard-two-page.component.html',
  styleUrls: ['./todo-dashboard-two-page.component.scss'],
})
export class TodoDashboardTwoPageComponent implements OnDestroy {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;

  selectedTab = 'All';

  fectedTodos: TodoModel[] = [];
  upcomingTodos: TodoModel[] = [];
  pastTodos: TodoModel[] = [];
  isLoading = false;
  isPaused = true;
  currentUser: any = {};
  statusParam: string = '';
  permissions = PermissionLists;
  isUpdateTodo: boolean = false;

  calType: string = 'day';

  private subscriptions: Subscription = new Subscription();
  private unsubscribe: Subject<void> = new Subject();
  fectedTodosOriginal: any = [];
  selectedDate: any = new Date().toISOString().split('T')[0];
  // selectedDate: any
  selectedEndDate: any = moment().endOf('d').toISOString();
  readonly allMonths = Array.from({ length: 12 }, (_, i) => {
    const date = new Date(0, i);
    return {
      key: i + 1,
      value: date.toLocaleString('default', { month: 'long' }),
    };
  });
  currentMonth!: string;
  selectedYear: number = new Date().getFullYear();
  startDate!: Date;
  isDropdownOpen: boolean = false;
  isDropdownOpen2: boolean = false;
  isFilterDropdownOpen: boolean = false;
  todoFilterParams = [
    { name: 'All Todos', value: 'all-todos' },
    { name: 'My Todos', value: 'my-todos' },
  ];
  filterValue: string = 'All Todos';

  allCalTypes: string[] = ['day', 'week', 'month'];

  // filter: string = 'all-todos';
  allTodo: any = [];
  todoLoading: boolean = false;
  isFiltered: boolean = false;
  isFetchingTodoCount: boolean = false;
  role: string | undefined;
  isAdmin: boolean = false;

  constructor(
    private store$: Store,
    private router: Router,
    private route$: ActivatedRoute,
    private location: Location,
    private toastr: ToastrService,
    private notifier: NotifierService,
    private permission$: PermissionsService,
    private tour$: TourService,
    private cookieService: CookieService,
    private todo$: TodoService,
    private actions: Actions
  ) {
    this.initTenantUser();

    // this.subscriptions.add(
    //   this.actions.pipe(ofType(TodoActions.fetchTodosByUserIdSuccess))
    //   .subscribe(({ result }) => {
    //     this.totalResults = result.totalCount
    //     if (result['items']){
    //       this.fectedTodos =
    //       (this.selectedTab != 'In-Progress') ?
    //       result['items'] :
    //       result['items'].filter(todo =>( todo.TodoStatus != 'Todo' &&  todo.TodoStatus != 'OverDue' &&  todo.TodoStatus != 'Completed'));
    //       this.fectedTodosOriginal =
    //       (this.selectedTab != 'In-Progress') ?
    //       result['items'] :
    //       result['items'].filter(todo =>( todo.TodoStatus != 'Todo' &&  todo.TodoStatus != 'OverDue' &&  todo.TodoStatus != 'Completed'));
    //     }

    //     else this.fectedTodos = [];
    // }))

    this.notifier.$isLoading
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((loading) => (this.isLoading = loading));

    this.route$.queryParams.subscribe({
      next: (param) => {
        if (param['id']) {
          this.openTodo(param['id']);
        }
      },
    });

    this.todo$.todoIsUpdated$.subscribe((res) => {
      this.isUpdateTodo = res;
      if (this.isUpdateTodo) {
        this.allTodo = [];
        this.pageNumber = 1;
        this.fetchTodosByStatus(this.selectedTab);
      }
    });

    this.store$
      .select(AuthActions.selectCurrentUserRole)
      .subscribe((el) => (this.role = el));

    this.currentMonth = new Date().toLocaleString('default', { month: 'long' });
  }

  openTodo(id: string) {
    this.todo$.updateTodoDetailCtrl(true);
    this.todo$.updateTodoDetailList({ selectedId: id, list: [] });
  }

  ngOnInit(): void {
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

    if (this.role == 'Super Admin') {
      this.isAdmin = true;
    }

    // if(startTour == '1') {
    //   this.cookieService.delete("tour")
    //   this.cookieService.set("tour", '2', 100)
    //   this.tour$.start()
    // }

    // this.fetchTodosByStatus(this.selectedTab);
    this.todo$.saveSelectedDate(this.selectedDate);
  }

  getTodoStats() {
    let params = {
      startDate: this.selectedDate,
      endDate: this.selectedEndDate,
    };
    this.todo$
      .getTodoAnalyticsbyStatus(this.memberid || this.currentUser.Id, params)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe({
        next: (res) => {
          this.isFetchingTodoCount = false;
          let general = res.Data?.General;
          let personal = res.Data?.Personal;
          this.todoBadgesGeneral = {
            todo: general.Todo || 0,
            progress: general.InProgress || 0,
            overdue: general.Overdue || 0,
            completed: general.Completed || 0,
          };
          this.todoBadgesPersonal = {
            todo: personal.Todo,
            progress: personal.InProgress,
            overdue: personal.Overdue,
            completed: personal.Completed,
          };
          if (this.filterValue) {
            if (this.filterValue == 'All Todos') {
              this.todoBadges = this.todoBadgesGeneral;
            } else this.todoBadges = this.todoBadgesPersonal;
          }
        },
      });
  }

  // setBadge(val: string) {
  //   this.filter = val
  //   if (val == 'all-todos') {
  //     this.todoBadges = this.todoBadgesGeneral
  //   } else this.todoBadges = this.todoBadgesPersonal
  // }

  goBack() {
    this.location.back();
  }

  todoBadges = {
    todo: 0,
    progress: 0,
    overdue: 0,
    completed: 0,
  };

  todoBadgesGeneral = {
    todo: 0,
    progress: 0,
    overdue: 0,
    completed: 0,
  };

  todoBadgesPersonal = {
    todo: 0,
    progress: 0,
    overdue: 0,
    completed: 0,
  };

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  totalResults = 10;
  pageNumber = 1;
  pageSize = 10;

  updatePageNumber(pageNo: number) {
    this.pageNumber = pageNo;

    this.fetchTodosByStatus(this.selectedTab);
  }

  selectTab(tab: string) {
    if (tab != this.selectedTab) {
      this.fetchTodosByStatus(tab);
    }
  }

  memberid: string = '';
  loadTodobyUser(member: any) {
    console.log(member);
    this.memberid = member.Id;
    if (this.memberid) {
      this.fetchTodosByStatus(this.selectedTab);
    }
  }

  fetchTodosByStatus(selectedTab: string) {
    this.todoLoading = true;
    this.isFetchingTodoCount = true;
    if (this.selectedTab != selectedTab) {
      this.selectedTab = selectedTab;
      this.pageNumber = 1;
      this.pageSize = 10;
      this.totalResults = 0;
      this.allTodo = [];
    } else {
    }

    if (this.pageNumber == 1) {
      this.allTodo = [];
      this.fectedTodos = [];
      this.fectedTodosOriginal = [];
    }

    switch (selectedTab) {
      case 'All':
        this.statusParam = '';
        break;
      case 'Todo':
        this.statusParam = 'Todo';
        break;
      case 'Overdue':
        this.statusParam = 'OverDue';
        break;
      case 'Completed':
        this.statusParam = 'Completed';
        break;
      case 'In-Progress':
        this.statusParam = 'InProgress';
        //this.statusParam = 'Review';
        break;
      default:
        this.statusParam = '';
    }

    this.notifier.updateLoading(true);
    this.todo$
      .fetchTodosByUserId(this.memberid || this.currentUser.Id, {
        pageNumber: this.pageNumber,
        pageSize: this.pageSize,
        statusParam: this.statusParam,
        app: 'Joble',
        startDate: this.selectedDate,
        endDate: this.calType != 'day' ? this.selectedEndDate : null,
        meMode: this.filterValue == 'All Todos' ? false : true,
        strictStartDate: this.calType != 'day' ? false : true,
        // endDate: this.selectedEndDate
      })
      .subscribe({
        next: (res) => {
          this.todoLoading = false;
          this.fectedTodos = [];
          this.fectedTodosOriginal = [];
          this.notifier.updateLoading(false);
          if (res.ResponseCode == '200') {
            this.fectedTodos.push(...this.allTodo);
            this.fectedTodosOriginal.push(...this.allTodo);

            this.getTodoStats();
            let result = res.Data;
            this.totalResults = result.TotalSize;
            this.pageNumber = result.PageNumber;
            this.pageSize = result.PageSize;
            // const todoResult = this.sortTodosByCreatedDate(result['Items']);

            // const todoResult = this.filterTodosByDate(result['Items']);

            const todoResult = result['Items'];

            if (todoResult) {
              let fectedTodos =
                this.selectedTab != 'In-Progress'
                  ? todoResult
                  : todoResult.filter(
                      (todo: TodoModel) =>
                        todo.TodoStatus != 'Todo' &&
                        todo.TodoStatus != 'OverDue' &&
                        todo.TodoStatus != 'Completed'
                    );
              this.fectedTodos = this.isFiltered ? [] : this.fectedTodos;
              // Prevent duplicates
              fectedTodos.forEach((todo: TodoModel) => {
                const alreadyExists = this.fectedTodos.some(
                  (existingTodo: TodoModel) => existingTodo.Id === todo.Id
                );
                if (!alreadyExists) {
                  console.log(fectedTodos);
                  this.fectedTodos.push(todo);
                }
              });
              // this.fectedTodos.push(...fectedTodos)
              this.fectedTodosOriginal.push(...fectedTodos);
              this.allTodo = [...this.fectedTodos];
              this.isFiltered = false;
            } else this.fectedTodos = [];

            // this.allTodo = [...this.fectedTodos]

            // if (this.fectedTodos.length > 0) {
            //   console.log(this.fectedTodos, 'fected todos');

            //    // **Separate into two arrays**
            //   this.overdueAndCompletedTodo = this.fectedTodos.filter(
            //     (todo: TodoModel) => todo.TodoStatus === 'OverDue' || todo.TodoStatus === 'Completed'
            //   );

            //   this.pendingAndInprogressTodo = this.fectedTodos.filter(
            //     (todo: TodoModel) => todo.TodoStatus === 'Todo' || todo.TodoStatus === 'InProgress'
            //   );
            // }

            if (this.fectedTodos.length > 0) {
              this.fectedTodos = this.fectedTodos.sort(
                (a, b) =>
                  new Date(a.StartDateAndTime).getTime() -
                  new Date(b.StartDateAndTime).getTime()
              );
              let line = this.fectedTodos.find((f) =>
                moment(f.StartDateAndTime).isAfter()
              );
              console.log(line);
              if (line) {
                this.globalTime = line?.StartDateAndTime;
                this.globalId = line?.Id;
              }

              // **Separate into two arrays**
              // this.overdueAndCompletedTodo = this.fectedTodos.filter(
              //   (todo: TodoModel) => todo.TodoStatus === 'OverDue' || todo.TodoStatus === 'Completed'
              // );

              // this.upcomingTodos = this.fectedTodos.filter(
              //   (todo: TodoModel) => new Date(todo.StartDateAndTime) >= currentDateTime
              // );

              console.log(this.fectedTodos, 'fected todos past');
              // console.log(this.pastTodos, 'fected todos past');
              // console.log(this.upcomingTodos, 'fected todos upcoming');
            }
          }
          this.todo$.changeIsUpdateTodo(false);
        },
        error: (err) => {
          this.todoLoading = false;
          this.notifier.updateLoading(false);
        },
      });
  }

  globalTime: any;
  globalId: any;

  checkLine(todo: TodoModel) {
    let show = moment(todo.StartDateAndTime).isBefore();
    console.log(show, 'isshow');

    if (show) {
      this.globalTime = todo.StartDateAndTime;
      this.globalId = todo.Id;

      console.log(this.globalTime, this.globalId, 'show');
    }
  }

  filterTodosByDate(todoData: any[]) {
    let filteredTodos;

    filteredTodos = todoData.filter((todo) => {
      // Get only the date part (local date)
      const todoDate = new Date(todo.StartDateAndTime).toDateString();
      const selectedDate = new Date(this.selectedDate).toDateString();

      return todoDate === selectedDate;
    });

    return filteredTodos;
  }

  goToCalendar() {
    this.router.navigate(['/suite/pkg/calendar'], {
      queryParams: { activeTab: 'calender' },
    });
  }

  initTenantUser(eve?: any) {
    if (eve == 'update') {
      this.statusParam = 'InProgress';
      this.selectedTab = 'In-Progress';
    }
    if (eve == 'complete') {
      this.statusParam = 'Completed';
      this.selectedTab = 'Completed';
      this.getTodoStats();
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
              startDate: '',
              endDate: '',
              meMode: false,
              strictStartDate: false,
            },
          })
        );
        this.allTodo = [];
        this.fetchTodosByStatus(this.selectedTab);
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

  sortTodosByCreatedDate(todo: TodoModel[]): TodoModel[] {
    return todo.sort((a, b) => {
      const dateA = new Date(a.CreatedDate);
      const dateB = new Date(b.CreatedDate);
      return dateB.getTime() - dateA.getTime();
    });
  }

  onDateSelected(date: any) {
    this.isFiltered = true;
    this.pageNumber = 1;
    this.pageSize = 100;

    if (this.calType == 'week') {
      this.selectedDate = new Date(date.start).toISOString();
      this.selectedEndDate = new Date(date.end).toISOString();
    } else if (this.calType == 'day') {
      this.selectedDate = this.formatdate(date);
      this.selectedEndDate = moment(date).add(1, 'd').toISOString();
    }

    this.todo$.saveSelectedDate(this.selectedDate);
    // this.selectedEndDate = moment(this.selectedDate).add(1, 'days').format('YYYY-MM-DD');
    this.fetchTodosByStatus(this.selectedTab);
  }

  formatdate(selectedDate: any) {
    const date = new Date(selectedDate);
    date.setHours(date.getHours() - date.getTimezoneOffset() / 60);

    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');

    const formattedDate = `${year}-${month}-${day}`;
    return formattedDate;
  }

  updateMonth() {
    // this.currentMonth = event;
    const selectedMonth = this.getMonth(this.currentMonth);
    if (selectedMonth) {
      this.startDate = new Date(this.selectedYear, selectedMonth.key - 1, 1);
    }
  }

  getMonth(value: string) {
    return this.allMonths.find((month) => month.value === value);
  }

  sumStatus() {
    return (
      this.todoBadges.completed +
      this.todoBadges.overdue +
      this.todoBadges.progress +
      this.todoBadges.todo
    );
  }

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  toggleType() {
    this.isDropdownOpen2 = !this.isDropdownOpen2;
  }

  selectType(month: string) {
    this.calType = month;
    if (this.calType == 'month') {
      this.selectMonth(this.currentMonth);
    }
    if (this.calType == 'week') {
      this.selectedDate = moment().startOf('w').toISOString();
      this.selectedEndDate = moment().endOf('w').toISOString();
      this.fetchTodosByStatus(this.selectedTab);
    }
    if (this.calType == 'day') {
      this.selectedDate = moment().startOf('d').toISOString();
      this.selectedEndDate = moment().endOf('d').toISOString();
      this.fetchTodosByStatus(this.selectedTab);
    }
  }

  toggleFilterDropdown() {
    this.isFilterDropdownOpen = !this.isFilterDropdownOpen;
  }

  selectMonth(month: string) {
    this.currentMonth = month;
    const selectedMonth = this.getMonth(this.currentMonth);
    if (selectedMonth) {
      this.startDate = new Date(this.selectedYear, selectedMonth.key - 1, 1);

      if (this.calType == 'month') {
        this.selectedDate = this.startDate.toISOString();
        this.selectedEndDate = new Date(
          this.selectedYear,
          selectedMonth.key,
          0
        ).toISOString();
        this.fetchTodosByStatus(this.selectedTab);
      }
    }
    this.isDropdownOpen = false;
  }

  selectFilterValue(value: string) {
    this.pageNumber = 1;
    this.filterValue = value;
    this.isFilterDropdownOpen = false;
    this.allTodo = [];
    this.memberid = '';
    this.fetchTodosByStatus(this.selectedTab);
  }

  // HostListener to listen for clicks anywhere on the document
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const targetElement = event.target as HTMLElement;

    // Close dropdown if the click is outside the custom-select container
    if (targetElement && !targetElement.closest('.custom-select')) {
      this.isDropdownOpen = false;
      this.isFilterDropdownOpen = false;
    }
  }

  @ViewChild('scrollContainer', { static: false }) scrollContainer!: ElementRef;

  scrollReload() {
    const element = this.scrollContainer.nativeElement as HTMLElement;
    const height = Math.ceil(
      Math.abs(element.scrollTop) + element.offsetHeight + 100
    );
    const scrollHeight = element.scrollHeight;

    if (height >= scrollHeight) {
      if (!this.todoLoading) {
        if (this.allTodo.length < this.totalResults) {
          this.updatePageNumber(this.pageNumber + 1);
        }
      }

      // this.loadMessages$.next();
    }
  }

  get isMe() {
    return this.memberid === this.currentUser?.Id;
  }
}
