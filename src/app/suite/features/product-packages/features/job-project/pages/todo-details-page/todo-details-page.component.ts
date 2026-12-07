import { updateTodoStatus } from './../../../../../../../store-core/store/todo-status.store/todo-status.actions';
import {
  Component,
  ElementRef,
  Input,
  ViewChild,
  HostListener,
  OnDestroy,
  Renderer2,
} from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, Subject, takeUntil } from 'rxjs';
import { TodoStatusModel } from 'src/app/suite/features/shared/models/project/todo-status.model';
import {
  TodoModel,
  todoStatus,
} from 'src/app/suite/features/shared/models/project/todo.model';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import * as TodoStatusActions from '@store/todo-status.store';
import { environment } from 'src/environments/environments';
import * as AuthActions from '@store/auth.store';
import * as ProjectActions from '@store/project.store';
import * as SprintActions from '@store/sprint.store';
import * as UserActions from '@store/user.store';
import * as TeamMemberActions from '@store/team-member.store';
import { selectSprintById } from '@store/sprint.store';
import * as TodoActions from '@store/todo.store';
import { ProjectModel } from 'src/app/suite/features/shared/models/project/project.model';
import { SprintModel } from 'src/app/suite/features/shared/models/project/sprint.model';
import { Router } from '@angular/router';
import { Actions, ofType } from '@ngrx/effects';
import { ToastrService } from 'ngx-toastr';
import { ConfirmationModal } from 'src/app/suite/features/shared/modals/confirmation-modal/confirmation-modal.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ReassignTodoComponent } from '../reassign-todo/reassign-todo.component';
import { TimesheetService } from 'src/app/suite/features/shared/services/timesheet.service';
import { getRandomColor } from 'src/app/suite/features/shared/helpers/functions.helpers';
import { getBase64Type, getContentType } from 'src/app/utils/download-helper';
import { NewTodoComponent } from '../new-todo/new-todo.component';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';
import { MatSelect } from '@angular/material/select';
import { DateRange } from '@angular/material/datepicker';
import * as moment from 'moment';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';

@Component({
  selector: 'todo-details-page',
  templateUrl: './todo-details-page.component.html',
  styleUrls: ['./todo-details-page.component.scss'],
})
export class TodoDetailsPageComponent implements OnDestroy {
  @Input() openAside = false;
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;

  private unsubscribe: Subject<void> = new Subject();

  startedWith_TodoId = '';
  currentTodo: any = {};
  todoList: any[] = [];
  sectionTodoIds: any[] = [];

  currentUser: any = {};
  userCompany: any = {};
  currentIndex: number = 0;

  comment: string = '';

  todoProject: ProjectModel | any = new ProjectModel();
  todoSprint: SprintModel | any = new SprintModel();

  allUsers: any = [];
  Addedby: string = '';
  todoFiles: any = [];
  userLists: any = [];
  commentLoading: boolean = false;
  commentLists: any;
  processedCommentLists: any = [];
  colors: any = [];
  selectedText: string = 'todo-details';
  editTodoData = {
    todoSummary: '',
    editTodoSummary: false,
  };
  showAssigneeComponent: boolean = false;
  showTimeEstimate: boolean = false;
  isPriorityDropdownOpen: boolean = false;
  openTag: boolean = false;
  private unsubscribe$: Subject<void> = new Subject();
  createdUpdate$!: Observable<any>;
  hasErrorUpdate$!: Observable<any>;
  loggedInUserAuth: any;
  @ViewChild('prioritySelect') prioritySelect!: MatSelect;
  priorityList = [
    {
      name: 'Low',
      value: 0,
    },
    {
      name: 'Medium',
      value: 1,
    },
    {
      name: 'High',
      value: 2,
    },
  ];
  todoStartDate: any;
  todoEndDate: any;
  todoId: any;
  isShowTodoDetails: boolean = false;
  saveLoading: boolean = false;

  constructor(
    private todo$: TodoService,
    private timeSheet$: TimesheetService,
    private actions: Actions,
    private router: Router,
    private dialog: MatDialog,
    private toastr: ToastrService,
    private store$: Store,
    private ui$: UiStateService,
    private elementRef: ElementRef,
    private renderer: Renderer2
  ) {
    this.todo$.todoId$.subscribe((id) => {
      this.todoId = id;
      if (this.todoId) {
        this.store$.dispatch(
          TodoActions.fetchTodoById({ todoId: this.todoId })
        );
        this.actions
          .pipe(ofType(TodoActions.fetchTodoByIdSuccess))
          .pipe(takeUntil(this.unsubscribe))
          .subscribe((data) => {
            const todo = data.todo;
            this.currentTodo = { ...todo };
            this.todoStartDate = this.currentTodo.StartDateAndTime;
            this.todoEndDate = this.currentTodo.EndTime;
            this.isShowTodoDetails = true;

            this.checkExist();
          });
        this.getTodoFiles();
        this.getTodoComments();
      }
    });
    // this.listenForUpdate();
    this.initTenantUser();

    // this.tenants$ = this.actions$.pipe(ofType(UserActions.getTenantUsersSuccess)); //-- All User Endpoint

    this.store$.select(TeamMemberActions.selectAllTeamMembers).subscribe({
      next: (res: any) => {
        if (res) {
          this.allUsers = res;
        }
      },
    });

    this.todo$.$pauseTimer.subscribe({
      next: (val) => {
        this.todo$.$updatedTodo.subscribe({
          next: (activeTodo) => {
            this.check();
            if (this.currentTodo.Id == activeTodo.Id) this.isPaused = val;
          },
        });
      },
    });

    this.store$
      .select(AuthActions.selectCurrentUser)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((user: any) => {
        this.loggedInUserAuth = user;
        console.log(this.loggedInUserAuth, 'user');
      });

    this.createdUpdate$ = this.actions.pipe(
      ofType(TodoActions.updateTodoSuccess)
    );
    this.hasErrorUpdate$ = this.actions.pipe(
      ofType(TodoActions.updateTodoFailure)
    );
  }

  check() {
    let activeTodo = localStorage.getItem('activeTodo');
    if (activeTodo && this.currentTodo.Id == JSON.parse(activeTodo).Id) {
      this.currentTodo = JSON.parse(activeTodo);
      // console.log(this.currentTodo, 'current todo');
      // this.pauseTimer();
    }
    // else
    // this.showTime = false
  }

  closeDialog() {
    this.todo$.updateTodoDetailCtrl(false);
    this.selectedText = 'todo-details';
    this.editTodoData.editTodoSummary = false;
  }

  initTenantUser() {
    console.log('called init tenant');
    this.store$
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((comp: any) => {
        this.userCompany = comp;
        console.log(this.userCompany, 'user company');
      });

    this.store$
      .select(AuthActions.selectCurrentUserProfile)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((user: any) => {
        this.currentUser = user;
        console.log(this.currentUser, 'comment user');
      });
  }

  listenForUpdate() {
    this.todo$.todoDetailList
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((data: any) => {
        debugger;
        if (data['selectedId']) {
          this.startedWith_TodoId = data?.selectedId || '';
          this.todoList = data?.list || [];
          this.sectionTodoIds = data?.sectionTodoIds || [];

          // Create a new copy to avoid immutability issues
          const selectedTodo = this.todoList.length
            ? this.todoList.find((t: any) => t.Id === this.startedWith_TodoId)
            : null;
          if (selectedTodo)
            this.currentTodo = selectedTodo ? { ...selectedTodo } : null;
          this.currentIndex = this.todoList
            .map((t) => t.Id)
            .indexOf(this.currentTodo?.Id || '');

          this.store$
            .select(TodoActions.selectTodoById(data?.selectedId))
            .pipe(takeUntil(this.unsubscribe))
            .subscribe((todo) => {
              if (todo) {
                // Ensure immutability here as well
                this.currentTodo = { ...todo };
                this.todoStartDate = this.currentTodo.StartDateAndTime;
                this.todoEndDate = this.currentTodo.EndTime;

                this.userLists = this.currentTodo?.AssignedTo
                  ? [this.currentTodo.AssignedTo]
                  : [];
                this.updateDeps();
                console.log(this.currentTodo, 'this is current todo');
              }
            });
        }
      });
  }

  updateDeps() {
    if (this.currentTodo.ProjectMgmt_ProjectId) {
      this.store$
        .select(
          ProjectActions.selectProjectById(
            this.currentTodo.ProjectMgmt_ProjectId
          )
        )
        .pipe(takeUntil(this.unsubscribe))
        .subscribe((proj) => (this.todoProject = proj));
    }

    if (this.currentTodo.SprintProjectId) {
      this.store$
        .select(
          SprintActions.selectSprintById(this.currentTodo.SprintProjectId)
        )
        .pipe(takeUntil(this.unsubscribe))
        .subscribe((sprint) => (this.todoSprint = sprint));
    }

    this.getTodoFiles();
    this.getTodoComments();
  }

  getTodoFiles() {
    this.todo$
      .fetchTodoFiles(this.todoId)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((files: any) => {
        this.todoFiles = files.Data;
      });
  }

  downloadFile(file: any) {
    let type = file.TodoFileName.split('.')[file.TodoFileName.split('.').length - 1]
    console.log(type);
    var a = document.createElement("a"); //Create <a>
    a.href = getBase64Type(type) + file.Base64String; //Image Base64 Goes here
    a.download = file.TodoFileName; //File name Here
    a.click(); //Downloaded file
  }

  getTodoComments() {
    // if(this.currentTodo.ProjectMgmt_ProjectId){
    //   this.timeSheet$.fetchTodoComments(this.currentTodo.ProjectMgmt_ProjectId, this.currentTodo.Id)
    //   .pipe(takeUntil(this.unsubscribe))
    //   .subscribe({
    //     next: res => {
    //       if (res['ResponseCode'] == '200') {
    //         this.commentLists = res['Data'].Comments
    //         this.processComments()
    //       } else {
    //         this.toastr.error(res['ResponseMessage'], 'Error')
    //       }
    //     }, error: err => {
    //       this.toastr.error(err.error['ResponseMessage'], 'Error')
    //     }
    //   })
    // }
    this.timeSheet$
      .fetchTodoCommentsbyID(this.todoId)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe({
        next: (res) => {
          if (res['ResponseCode'] == '200') {
            this.commentLists = res['Data'];
            // this.processComments()
            console.log(this.commentLists, 'comments');

            this.colors = getRandomColor(this.commentLists.length);
          } else {
            this.toastr.error(res['ResponseMessage'], 'Error');
          }
        },
        error: (err) => {
          this.toastr.error(err.error['ResponseMessage'], 'Error');
        },
      });
  }

  // processComments() {
  //   this.processedCommentLists = []
  //   this.commentLists.map((com: any) => {
  //     let data = {
  //       data: com,
  //       user: user,
  //       avatarText: `${user.FirstName.slice(0, 1)}${user.LastName.slice(0, 1)}`
  //     }
  //     this.processedCommentLists.push(data)
  //   })
  // }

  previousTodo() {
    this.currentIndex = this.todoList.map(t => t.Id).indexOf(this.currentTodo.Id)
    if (this.currentIndex > 0) {
      this.currentTodo = this.todoList[this.currentIndex - 1];
      this.currentIndex = this.todoList
        .map((t) => t.Id)
        .indexOf(this.currentTodo.Id);
      this.updateDeps();
    }
  }

  nextTodo() {
    this.currentIndex = this.todoList.map(t => t.Id).indexOf(this.currentTodo.Id)
    this.updateDeps();
  }

  editTodo(todoId: string) {
    if (todoId) {
      let dialogConfig = new MatDialogConfig();
      dialogConfig.minHeight = '50vh';
      dialogConfig.maxHeight = '90vh';
      dialogConfig.minWidth = '30%';
      dialogConfig.maxWidth = '100%';
      dialogConfig.backdropClass = 'back-drop';
      dialogConfig.panelClass = 'custom-popup-child';
      dialogConfig.disableClose = true;
      dialogConfig.data = {
        type: 'free',
        sprintId: this.todoSprint ? this.todoSprint.Id : '',
        project: '',
        edit: this.currentTodo,
      };
      this.todo$.updateTodoDetailCtrl(false);

      this.dialog
        .open(NewTodoComponent, dialogConfig)
        .afterClosed()
        .subscribe((el) => {
          if (el) {
            if (this.todoSprint) {
              this.store$.dispatch(
                TodoStatusActions.fetchTodoStatusBySprintId({
                  sprintId: this.todoSprint.Id,
                })
              );
              this.store$.dispatch(
                TodoActions.fetchTodosBySprintId({
                  sprintId: this.todoSprint.Id,
                  page: {
                    pageNumber: 1,
                    pageSize: 100,
                  },
                })
              );
            }
            // this.dialog.closeAll()
            // this.goBack();
          }
        });
    }
    // this.router.navigate(['/suite/pkg/project/edit-todo/' + todoId])
  }

  deleteTodo(todoId: string) {
    this.store$.dispatch(TodoActions.removeTodo({ id: todoId }));

    this.actions
      .pipe(ofType(TodoActions.removeTodoSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((data) => {
        this.toastr.info('', data.message);
        this.todo$.changeIsUpdateTodo(true);
      });

    this.actions
      .pipe(ofType(TodoActions.removeTodoFailure))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((data) => {
        this.toastr.error('', 'Failed to delete!');
      });
  }

  // completeTodo(todoId: string) {
  //   console.log('our result called complete todo');
  //   if (this.sectionTodoIds.includes(todoId)) {
  //     // Get all todos in the sprint section as the current todo
  //     let sectionTodosArr = this.todoList.filter(todo => this.sectionTodoIds.includes(todo.Id));
  //     let readyToPost = [];
  //     this.todo$.stopTimer();

  //     // Transform Data to API compatible structure
  //     for (let index = 0; index < sectionTodosArr.length; index++) {
  //       readyToPost.push({
  //         TodoId: sectionTodosArr[index].Id,
  //         Order: index,
  //         Status: sectionTodosArr[index].Id == this.currentTodo.Id ? 'Completed' : sectionTodosArr[index].TodoStatus
  //       });
  //     }

  //     console.log(this.currentTodo.Id, readyToPost, this.todoList);
  //     if (readyToPost.length)
  //       this.store$.dispatch(TodoActions.updateTodoOrderAndStatus({ dataArr: readyToPost }));

  //     this.actions.pipe(ofType(TodoActions.updateTodoOrderAndStatusSuccess))
  //       .pipe(takeUntil(this.unsubscribe))
  //       .subscribe(() => {
  //         console.log('Updated Section');
  //         this.toastr.info('Todo updated successfully', '');

  //         // Refetch Sprint to trigger section update
  //         this.store$.dispatch(TodoActions.fetchTodosBySprintId({
  //           sprintId: this.todoSprint.Id, page: {
  //             pageNumber: 1,
  //             pageSize: 100
  //           }
  //         }))
  //       });

  //     this.actions.pipe(ofType(TodoActions.updateTodoOrderAndStatusFailure))
  //       .pipe(takeUntil(this.unsubscribe))
  //       .subscribe(() => {
  //         this.toastr.error('Todo update failed', '');
  //       });
  //   }

  // }

  completeTodo(todoId: string) {
    this.todo$
      .updateTodoStatus(todoId, todoStatus.COMPLETED)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((res: any) => {
        if (res['ResponseCode'] == '200') {
          this.toastr.success('Status Changed Successfully');
          this.todo$.stopTimer();
          this.todo$._updatedTodo;
          this.store$.dispatch(
            TodoActions.fetchTodosByUserId({
              userId: this.currentUser.Id,
              page: {
                pageNumber: 1,
                pageSize: 100,
                statusParam: '',
                app: 'Joble',
              },
            })
          );
          this.ui$.refreshDashboard.next(true);
          // this.reload.emit()
        }
      });
    setTimeout(() => {
      this.todo$.changeIsUpdateTodo(true);
    }, 1000);
  }

  // reassignTodo() {
  //   this.todo$.updateTodoDetailCtrl(false)

  //   let dialogConfig = new MatDialogConfig();
  //   dialogConfig.minHeight = '50vh';
  //   dialogConfig.maxHeight = '90vh';
  //   dialogConfig.width = '30%';
  //   // dialogConfig.maxWidth = '100%';
  //   dialogConfig.backdropClass = 'back-drop'
  //   dialogConfig.panelClass = 'custom-popup-child'
  //   dialogConfig.data = { list: this.userLists, todo: this.currentTodo }

  //   this.dialog.open(ReassignTodoComponent, dialogConfig)
  // }

  confirmationDialog(question: string, key: string, todoId: string): void {
    const dialogRef = this.dialog.open(ConfirmationModal, {
      data: { question, key },
    });
    dialogRef.afterOpened().subscribe(() => {
      this.todo$.updateTodoDetailCtrl(false);
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result && result['key'] == 'complete') {
        this.completeTodo(todoId);
      } else if (result && result['key'] == 'delete' && todoId) {
        this.deleteTodo(todoId);
      } else {
        this.todo$.updateTodoDetailCtrl(true);
      }
    });
  }

  getUser(userId: string) {
    if (userId) {
      let user = this.allUsers.find((el: any) => el.Id == userId);
      return user ? user.FirstName + ' ' + user.LastName : 'Admin';
    }
    return 'Admin';
  }

  submitComment() {
    if (!this.comment.trim()) return;
    this.commentLoading = true;

    this.timeSheet$
      .addCommenttoTodo(this.currentTodo.Id, this.comment)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe({
        next: (res) => {
          this.commentLoading = false;
          if (res['ResponseCode'] == '200') {
            this.comment = '';
            this.getTodoComments();
            this.toastr.success('Comment Saved', 'Success');
          } else {
            this.toastr.error(res['ResponseMessage'], 'Error');
          }
        },
        error: (err) => {
          this.commentLoading = false;
          this.toastr.error(err.error['ResponseMessage'], 'Error');
        },
      });
  }

  isPaused: boolean = true;

  playTimer(todo: TodoModel) {
    if (todo.TodoStatus == 'Todo' || todo.TodoStatus == 'OverDue')
      this.updateTodoStatus(todo);
    else this.todo$.playTimer(todo);
  }

  pauseTimer() {
    this.todo$.pauseTimer();
  }

  updateTodoStatus(todo: any) {
    this.todo$
      .updateTodoStatus(todo.Id, todoStatus.INPROGRESS)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((res: any) => {
        if (res['ResponseCode'] == '200') {
          this.toastr.success('Status Changed Successfully');
          var newtodo = { ...todo, TodoStatus: todoStatus.INPROGRESS };
          this.todo$.playTimer(newtodo);
          this.store$.dispatch(
            TodoActions.fetchTodosByUserId({
              userId: this.currentUser.Id,
              page: {
                pageNumber: 1,
                pageSize: 100,
                statusParam: '',
                app: 'Joble',
              },
            })
          );
          this.store$.dispatch(
            TodoStatusActions.fetchTodoStatusBySprintId({
              sprintId: this.todoSprint.Id,
            })
          );
        }
      });
  }
  userhasAccess: boolean = false;

  checkExist() {
    let stat;
    this.store$
      .select(TodoActions.selectTodoById(this.currentTodo.Id))
      .subscribe((tod) => {
        tod ? (stat = true) : (stat = false);
        this.userhasAccess = stat ? true : false;
      });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  getStatusClass(status: string | undefined): string {
    switch (status) {
      case 'Todo':
        return 'todo';
      case 'In Progress':
        return 'in_progress';
      case 'OverDue':
        return 'overdue';
      case 'Completed':
        return 'completed';
      default:
        return ''; // No class if the status doesn't match any condition
    }
  }

  getPriorityClass(priority: any): any {
    switch (priority) {
      case 0:
        return 'low-priority';
      case 1:
        return 'medium-priority';
      case 2:
        return 'high-priority';
      default:
        return '';
    }
  }

  toggleView(text: string) {
    this.selectedText = text;
  }

  toggleEditMode(field: string) {
    console.log(this.currentTodo, 'current todo from details');

    if (field === 'todo summary') {
      this.editTodoData.todoSummary = this.currentTodo.TodoSummary;
      this.editTodoData.editTodoSummary = true;
    }
  }

  autoResize(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    textarea.style.height = 'auto'; // Reset height
    textarea.style.height = `${textarea.scrollHeight}px`; // Set to scroll height
  }

  showAssignee() {
    if (this.currentTodo.TodoStatus === 'Completed') {
      this.toastr.info('You cannot reassign a completed todo');
      return;
    }
    this.isPriorityDropdownOpen = false;
    this.showTimeEstimate = false;
    setTimeout(() => {
      this.showAssigneeComponent = !this.showAssigneeComponent;
    });
  }

  selectMember(event: any, index?: any) {
    let avatar: IAvatar = {
      image: event.profilePicURL,
      id: event.id,
      name: event.fullName,
    };
    // const [firstName, lastName] = avatar.name.split(' ');
    this.reassignTodo(avatar.id);
    setTimeout(() => {
      this.showAssigneeComponent = false;
    }, 50);
  }

  closeAssigneeComponent() {
    setTimeout(() => {
      this.showAssigneeComponent = false;
    });
  }

  reassignTodo(teamMemberId: any) {
    let payload = {
      UserIds: [teamMemberId],
      ExternalMemberEmail: [],
      LoggedInUserId: this.loggedInUserAuth?.Id,
      Subdomain: this.userCompany.tenant.Subdomain,
    };

    this.todo$
      .assignUsertoTodo(this.currentTodo.Id, payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          // this.loading = false
          if (res['ResponseCode'] == '200') {
            this.toastr.success(
              this.currentTodo.TodoSummary +
              ' todo was successfully reassigned',
              'Success'
            );
            this.todo$.changeIsUpdateTodo(true);
            // this.store$.dispatch(
            //   TodoActions.fetchTodoById({ todoId: this.currentTodo.Id })
            // );
            this.store$.dispatch(
              TodoActions.fetchTodoById({ todoId: this.currentTodo.Id })
            );
            // this.store$.dispatch(TodoActions.fetchTodosByUserId({ userId: this.currentUser.Id, page: { pageNumber: 1, pageSize: 100, statusParam: '', app: 'Joble' } }))
            this.actions
              .pipe(ofType(TodoActions.fetchTodoByIdSuccess))
              .pipe(takeUntil(this.unsubscribe))
              .subscribe((data) => {
                this.currentTodo = data.todo;
              });
          } else {
            this.toastr.error(res['ResponseMessage'], 'Error');
          }
        },
        error: (err) => {
          // this.loading = false
          this.toastr.error(err.error['ResponseMessage'], 'Error');
        },
      });
  }

  updateTodo(dataField?: string, data?: any) {
    let todo: any = {
      TodoSummary: this.currentTodo.TodoSummary,
      StartDateAndTime: this.currentTodo?.StartDateAndTime
        ? this.currentTodo.StartDateAndTime
        : this.todoStartDate,
      EndTime: this.currentTodo?.EndTime
        ? this.currentTodo.EndTime
        : this.todoEndDate,
      Status: this.currentTodo?.TodoStatus,
      Priority: this.currentTodo.Priority,
      TimeEstimate: this.currentTodo?.Duration,
      Application: 'Joble',
      UserId: this.loggedInUserAuth?.Id || '',
      TodoDescription: this.currentTodo.TodoDescription,
    };

    // Check if StartDateAndTime is higher than EndTime
    const startDate = new Date(todo.StartDateAndTime);
    const endDate = new Date(todo.EndTime);
    this.saveLoading = true
    if (startDate && endDate && startDate > endDate) {
      this.toastr.warning(
        'Start date cannot be later than the end date.',
        'Invalid Dates'
      );
      return; // Stop method execution
    }

    const formData: FormData = new FormData();
    Object.keys(todo).forEach((k) => {
      formData.append(`${k}`, `${todo[k]}`);
    });

    this.store$.dispatch(
      TodoActions.updateTodo({ update: formData, id: this.currentTodo.Id })
    );
    this.createdUpdate$.pipe(takeUntil(this.unsubscribe)).subscribe({
      next: ({ todo }) => {
        // this.submitLoading = false
        this.toastr.info('To-do Updated!');
        this.todo$.changeIsUpdateTodo(true);
        this.saveLoading = false
        this.store$.dispatch(
          TodoActions.fetchTodoById({ todoId: this.currentTodo.Id })
        );
        this.actions
          .pipe(ofType(TodoActions.fetchTodoByIdSuccess))
          .pipe(takeUntil(this.unsubscribe))
          .subscribe((data) => {
            this.currentTodo = data.todo;
            console.log(this.currentTodo, 'my data');
          });
      },
    });

    this.hasErrorUpdate$.pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (p) => {
        this.saveLoading = false
        this.toastr.error(p.ResponseMessage || p.err.error, 'Failed to update');
      },
    });
  }

  onEnter() {
    // this.updateTodo();
  }

  openPriorityDropdown() {
    this.openTag = false;
    this.showTimeEstimate = false;
    this.showAssigneeComponent = false;
    this.isPriorityDropdownOpen = !this.isPriorityDropdownOpen;
    setTimeout(() => {
      this.prioritySelect.open();
    });
  }

  onPriorityClosed() {
    this.isPriorityDropdownOpen = false;
  }

  selectPriority(priority: number) {
    // Clone the object to avoid modifying the original
    this.currentTodo = {
      ...this.currentTodo,
      Priority: priority,
    };

    // this.updateTodo();

    setTimeout(() => {
      this.isPriorityDropdownOpen = false;
    });
  }

  openTimeEstimate() {
    this.openTag = false;
    this.showAssigneeComponent = false;
    this.isPriorityDropdownOpen = false;
    this.showTimeEstimate = !this.showTimeEstimate;
  }

  closeTimeEstimate() {
    setTimeout(() => {
      this.showTimeEstimate = false;
    });
  }

  onTimeEstimateFinalized(event: any, index?: any) {
    let dur = `${event.hours}h ${event.minutes}m`;

    this.currentTodo = {
      ...this.currentTodo,
      Duration: dur
    };
    // this.updateTodo();
    this.setStartandDueDate(this.currentTodo.StartDateAndTime)
    setTimeout(() => {
      this.showTimeEstimate = false;
    });
  }

  getStartandDueDateRange(startDate: string, dueDate: string) {
    return new DateRange(
      startDate ? new Date(startDate) : null,
      dueDate ? new Date(dueDate) : null
    );
  }

  setStartandDueDate(event: any) {
    const isoFormat = 'YYYY-MM-DDTHH:mm:ss';
    const startDate = event ? moment(event).format(isoFormat) : '';
    // const startDate = event;
    // const dueDate = event.end ? moment(event.end).format(isoFormat) : '';

    if (startDate !== null) {
      if (
        startDate !== this.currentTodo.StartDateAndTime
      ) {
        const h = parseInt(this.currentTodo.Duration?.split('h')[0]) || 0
        const m = parseInt(this.currentTodo.Duration?.split(' ')[1].split('m')[0]) || 0

        this.currentTodo = {
          ...this.currentTodo,
          StartDateAndTime: startDate,
          EndTime: moment(startDate).add(h, 'h').add(m, 'm').format(isoFormat),
        };
        // this.updateTodo();
        console.log(
          this.currentTodo.StartDateAndTime,
          this.currentTodo.EndTime,
          'updated start endtime'
        );
      }
    }
  }

  @HostListener('document:mousedown', ['$event.target'])
  onClickOutside(target: HTMLElement) {
    if (!this.elementRef.nativeElement.contains(target)) {
      this.isPriorityDropdownOpen = false;
    }
  }

  closePriorityComponent() {
    setTimeout(() => {
      this.isPriorityDropdownOpen = false;
    });
  }
}
