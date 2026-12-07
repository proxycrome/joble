import { Component, EventEmitter, Input, OnDestroy, Output, SimpleChanges } from '@angular/core';
// NGRX
import { Action, select, Store } from '@ngrx/store';
import * as TodoActions from '@store/todo.store';
import * as AuthActions from '@store/auth.store';
import * as SprintActions from '@store/sprint.store';
// RXJS
import { TodoModel, todoStatus } from 'src/app/suite/features/shared/models/project/todo.model';
import { Update } from '@ngrx/entity';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ConfirmationModal } from 'src/app/suite/features/shared/modals/confirmation-modal/confirmation-modal.component';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { act, Actions, ofType } from '@ngrx/effects';
import { Subject, take, takeUntil } from 'rxjs';
import { SprintService } from 'src/app/suite/features/shared/services/sprint.service';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';
import { NewTodoComponent } from '../../job-project/pages/new-todo/new-todo.component';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'todo-card-two',
  templateUrl: './todo-card-two.component.html',
  styleUrls: ['./todo-card-two.component.scss']
})
export class TodoCardTwoComponent {
  @Input() todo: TodoModel = new TodoModel;
  @Input() memberid: string = '';
  private unsubscribe: Subject<void> = new Subject();
  isPaused = true;
  @Output() pauseAllOtherTodos = new EventEmitter();
  @Output() reload = new EventEmitter();
  priorities = [
    'Low',
    'Medium',
    'High'
  ]
  showTime!: boolean;
  currentUser: any;
  avatars!: IAvatar[];
  assignedUsers: any;
  display: boolean = false;
  activeTodo: any;
  selectedTeamMemberAvatars: IAvatar[] = [];
  noImage: boolean = false;

  TODO: string = 'todo';
  IN_PROGRESS: string = "inprogress"
  OVERDUE: string = 'overdue'
  COMPLETED: string = 'completed'

  shouldRunTodoDetails: boolean = true;
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  lockTodo: boolean = false;

  constructor(
    private store$: Store,
    private dialog: MatDialog,
    private router: Router,
    private toastr: ToastrService,
    private actions: Actions,
    private sprint$: SprintService,
    public todo$: TodoService,
    private ui$: UiStateService
  ) {

    this.todo$.$updatedTodo
      .subscribe({
        next: (activeTodo) => {
          this.activeTodo = activeTodo
          console.log(this.activeTodo);
          this.check()
        }
      })

    this.todo$.$pauseTimer.subscribe({
      next: (val) => {
        this.check()
        if (this.todo.Id == this.activeTodo.Id) this.isPaused = val
        // else this.isPaused = true
      }
    });
  }

  ngOnInit(): void {
    this.todo = this.formatTodoStatus(this.todo);
    this.store$
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((comp: any) => {
        this.currentUser = comp.user;
      });
    if (this.todo) {
      this.todo.AssignedTo = this.todo.AssignedTo || '';
      // this.todo.TodoStatus = 
      // console.log(this.todo);

      // this.selectedTeamMemberAvatars = this.todo?.Members
      // this.transformSelectedUserToAvatar()
      this.display = true
    }
  }

  updateTodoStatus() {
    this.todo$.updateTodoStatus(this.todo.Id, todoStatus.INPROGRESS)
      .pipe(takeUntil(this.unsubscribe), take(1))
      .subscribe((res: any) => {
        if (res['ResponseCode'] == '200') {
          this.toastr.success('Status Changed Successfully')
          var newtodo = { ...this.todo, 'TodoStatus': todoStatus.INPROGRESS }
          this.todo$.playTimer(newtodo)
          this.store$.dispatch(TodoActions.fetchTodosByUserId({ userId: this.currentUser.Id, page: { pageNumber: 1, pageSize: 100, statusParam: todoStatus.INPROGRESS, app: 'Joble' } }))
          this.reload.emit('update')
        }
      })
  }

  transformSelectedUserToAvatar() {
    if (this.assignedUsers.length) {
      let avatar = this.assignedUsers.map((data: any) => ({ image: data.ProfileUrl, id: data.Id, name: data?.FirstName + ' ' + data?.LastName }));
      this.avatars = avatar;
    }
    else { this.avatars = []; }
    // console.log( this.avatars);
  }

  check() {
    let activeTodo = localStorage.getItem('activeTodo');
    if (activeTodo && this.todo.Id == JSON.parse(activeTodo).Id) {
      this.activeTodo = JSON.parse(activeTodo)
      this.todo = JSON.parse(activeTodo)
      this.showTime = true
      this.isPaused = false
      // this.pauseTimer();
    }
    else {
      this.showTime = false
    }

    if (activeTodo && this.todo.Id != JSON.parse(activeTodo).Id) {
      this.isPaused = true
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['memberid']) {
      if (changes['memberid'].currentValue) {
        this.lockTodo = true
      } else {
        this.lockTodo = false
      }
    }

    if (changes['todo'])
      if (changes['todo'].currentValue) {
        // this.todo$.timeToMilliseconds(changes['todo'].currentValue.TimeSpent);

        this.todo = changes['todo'].currentValue;
        // if (this.todo.Id) {
        //   this.store$.select(TodoActions.selectTodoById(this.todo.Id)).subscribe((todo) => {
        //     if (todo) this.todo = todo;
        //   });
        // }

        //  console.log('hey', changes)
        // if (changes['todo'])
        //   if (changes['todo'].currentValue['TimeSpent']) 
        //     this.timeElapsed = this.timeToMilliseconds(changes['todo'].currentValue.TimeSpent);

        // this.todo$.$pauseTimer.subscribe({ next: (val) => {

        //       // this.playTimer();
        //   }
        // }})

      }
  }

  // startTimer() {
  //    console.log(this.timeElapsed);

  //   this.startTime = Date.now() - this.timeElapsed; 
  //   this.timer = setInterval(() => {
  //     let elapsedTime = Date.now() - (this.startTime as number); 
  //     let hours = Math.floor(elapsedTime / 3600000); 
  //     let minutes = Math.floor((elapsedTime / 60000) % 60);
  //     let seconds = Math.floor((elapsedTime / 1000) % 60); 
  //     this.timer_value = this.pad(hours) + ":" + this.pad(minutes) + ":" + this.pad(seconds);

  //     let updatedTodo: Update<TodoModel> = {
  //       id: this.todo.Id,
  //       changes: {
  //         TimeSpent: this.timer_value,
  //       }
  //     }
  //     this.store$.dispatch(TodoActions.updateTodoTimeSpent({update: updatedTodo}));
  //     this.store$.select(TodoActions.selectTodoById(this.todo.Id)).subscribe((todo) => {
  //       if(todo) {
  //         this.todo = todo;
  //         localStorage.setItem('activeTodo', JSON.stringify(todo))
  //     }})
  //   }, 1000);
  // }

  // pauseTimer() {
  //   clearInterval(this.timer);
  //   this.timeElapsed = Date.now() - (this.startTime as number); 
  //   this.isPaused = true; 
  //   // this.todo$.updateTimer(true);
  // }

  // playTimer() {
  //   this.startTimer(); 
  //   this.isPaused = false;
  //   // this.todo$.updateTimer(false);
  // }

  // pad(num: number) {
  //   return num < 10 ? "0" + num : num;
  // }

  // timeToMilliseconds(time: string) {
  //   const [hours, minutes, seconds] = time.split(':');
  //   const milliseconds = (parseInt(hours, 10) * 60 * 60 * 1000) +
  //                        (parseInt(minutes, 10) * 60 * 1000) +
  //                        (parseInt(seconds, 10) * 1000);
  //   return milliseconds;
  // }


  pauseTimer() {
    localStorage.removeItem('todo_running');
    this.todo$.pauseTimer();
  }

  playTimer(todo: TodoModel) {
    if (todo.TodoStatus === 'Completed') {
      return;
    }
    this.shouldRunTodoDetails = false;

    let todoExist = localStorage.getItem('activeTodo');
    // console.log(todoExist);

    if (todoExist) {
      let playedTodo = JSON.parse(todoExist)
      if (playedTodo.Id == todo.Id) {
        this.todo$.playTimer(todo)
      } else {
        // this.confirmationDialog('Do you want to START this todo: ' + todo?.TodoId + '?', 'start-todo', todo);
        // this.todo$.playTimer(todo, 'InProgress')
        let status = this.getStatus(this.todo.TodoStatus)

        if (status == this.TODO || status == this.OVERDUE) this.updateTodoStatus()
        else this.todo$.playTimer(this.todo);
        setTimeout(() => {
          this.shouldRunTodoDetails = true;
        }, 2000);
        // return alert("Todo currently running. Stop active todo to begin another");
        // this.isPaused = false;
      }
    } else {
      // this.confirmationDialog('Do you want to START this todo: ' + todo?.TodoId + '?', 'start-todo', todo);
      let status = this.getStatus(this.todo.TodoStatus)

      if (status == this.TODO || status == this.OVERDUE) this.updateTodoStatus()
      else this.todo$.playTimer(this.todo);
      setTimeout(() => {
        this.shouldRunTodoDetails = true;
      }, 2000);
    }

  }

  selectPriorities(priority: number) {
    if (priority != null || priority != undefined) {
      try {
        return this.priorities[priority];
      } catch (error) {
        return 'Unknown'
      }
    }
    return 'Unset'
  }

  confirmationDialog(question: string, key: string, todo: TodoModel): void {
    const dialogRef = this.dialog.open(ConfirmationModal, {
      data: { question: question, key: key }
    });
    dialogRef.afterOpened().subscribe(() => {
      // Pause all Todos
      this.todo$.pauseTimer()
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        if (result.key == 'start-todo') {
          // Update Todo
          let status = this.getStatus(this.todo.TodoStatus)

          if (status == this.TODO || status == this.OVERDUE) this.updateTodoStatus()
          else this.todo$.playTimer(this.todo);
        }
        if (result && result['key'] == "complete") {
          this.completeTodo(todo.Id)
        }
        if (result.key == 'Delete') {
          this.todo$.deleteTodo(todo.Id).subscribe({
            next: res => {
              if (res) {
                this.toastr.success('Successfully deleted ' + todo.TodoName, 'Success')
                this.reload.emit()
              }
            }
          })
        }
      } else {
        // Don't Continue the todo in localstorage
        let todoExist = localStorage.getItem('activeTodo');
        if (todoExist) {
          // Continue todo
          let storageTodo = JSON.parse(todoExist);
          // this.todo$.playTimer(storageTodo);
        }
      }
    })
  }

  completeTodo(todoId: string) {
    this.shouldRunTodoDetails = false;
    this.todo$.updateTodoStatus(todoId, todoStatus.COMPLETED)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((res: any) => {
        if (res['ResponseCode'] == '200') {
          this.toastr.success('Status Changed Successfully')
          this.todo$.stopTimer()
          this.todo$._updatedTodo
          this.ui$.refreshDashboard.next(true);
          this.store$.dispatch(TodoActions.fetchTodosByUserId({ userId: this.currentUser.Id, page: { pageNumber: 1, pageSize: 100, statusParam: '', app: 'Joble', strictStartDate: false } }))
          this.reload.emit('complete')
        }
      })
    setTimeout(() => {
      this.shouldRunTodoDetails = true;
    }, 2000);

    // let readyToPost: any = []

    // readyToPost.push({
    //   TodoId: todoId,
    //   Order: 0,
    //   Status: 'Completed'
    // });

    // if (readyToPost.length)
    //   this.store$.dispatch(TodoActions.updateTodoOrderAndStatus({ dataArr: readyToPost }));

    // this.actions.pipe(ofType(TodoActions.updateTodoOrderAndStatusSuccess))
    //   .pipe(takeUntil(this.unsubscribe))
    //   .subscribe(() => {
    //     console.log('Updated Section');
    //     this.toastr.info('Todo updated successfully', '');
    //     this.reload.emit()
    //     // Refetch Sprint to trigger section update
    //     this.store$.dispatch(TodoActions.fetchTodosBySprintId({ sprintId: todoId }))
    //   });

    // this.actions.pipe(ofType(TodoActions.updateTodoOrderAndStatusFailure))
    //   .pipe(takeUntil(this.unsubscribe))
    //   .subscribe(() => {
    //     this.toastr.error('Todo update failed', '');
    //   });
  }


  todoDetails(todoId: string) {
    this.todo$.setTodoId(todoId);
    setTimeout(() => {
      if (this.shouldRunTodoDetails) {
        this.todo$.updateTodoDetailCtrl(true);
        this.todo$.updateTodoDetailList({ selectedId: todoId, list: [this.todo] });
      }
    }, 1000);
  }

  editTodo(todo: any) {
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
          if (el) {
            // this.goBack();
            this.store$.dispatch(TodoActions.fetchTodosByUserId({ userId: this.currentUser.Id, page: { pageNumber: 1, pageSize: 10, statusParam: '', app: 'Joble' } }))
          }
        })
    }

    // this.router.navigateByUrl('/suite/pkg/project/edit-todo/' + todo.Id)
  }

  deleteTodo(todo: any) {
    this.confirmationDialog('Are you sure you want to delete ' + todo.TodoName, 'Delete', todo)
  }


  formatTodoStatus(todo: TodoModel) {
    if (todo.TodoStatus === 'InProgress') {
      todo.TodoStatus = 'In Progress';
    }
    return todo;
  }
  getStatus(status: string) {
    return status.toLowerCase().replace(/\s/g, '');
  }

  timeToHours(timeString: string | undefined) {
    if (timeString) {
      // Split the time string into hours, minutes, and seconds
      const day = parseInt(timeString.split('.')[0])
      const [hours, minutes, seconds] = timeString.split(':').map(Number);

      // Convert everything to hours
      console.log(day, hours, minutes, seconds);

      return (hours + minutes / 60 + seconds / 3600).toFixed();
    } else return 0
  }

  rescheduleTodo(todoId: string) {
    this.shouldRunTodoDetails = false;
    setTimeout(() => {
      this.shouldRunTodoDetails = true;
    }, 2000);
  }

  getPriorityClass(priority: number) {
    switch (priority) {
      case 0:
        return 'low_priority';
      case 1:
        return 'medium_priority';
      case 2:
        return 'high_priority';
      default:
        return '';
    }
  }
}
