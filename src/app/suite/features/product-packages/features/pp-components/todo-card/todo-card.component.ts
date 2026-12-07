import { TodoModel, todoStatus } from 'src/app/suite/features/shared/models/project/todo.model';
import { Component, Input, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs/internal/Subscription';
import { SprintModel } from 'src/app/suite/features/shared/models/project/sprint.model';
import { environment } from 'src/environments/environments';
import * as SprintActions from '@store/sprint.store'
import * as TodoStatusActions from '@store/todo-status.store';
import * as TodoActions from '@store/todo.store'
import { Router } from '@angular/router';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';
import { ConfirmationModal } from 'src/app/suite/features/shared/modals/confirmation-modal/confirmation-modal.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { NewTodoComponent } from '../../job-project/pages/new-todo/new-todo.component';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'todo-card',
  templateUrl: './todo-card.component.html',
  styleUrls: ['./todo-card.component.scss']
})
export class TodoCardComponent {
  private unsubscribe: Subject<void> = new Subject();
  // @Input() Sprint: SprintModel = new SprintModel;
  @Input() Todo: TodoModel = new TodoModel;
  @Input() sections: number = 0;
  @Input() sprint: any;
  @Input() sectionIndex: number = 0;
  @Input() status: string = '';
  @Output() removeCard = new EventEmitter();

  subscriptions: Subscription = new Subscription();
  progress = 0;
  sectionIndexCache: number = 1;

  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;

  avatars: IAvatar[] = [];

  constructor(
    private todo$: TodoService,
    private toastr: ToastrService,
    private store$: Store,
    private router: Router,
    private dialog: MatDialog,
    private actions: Actions) {
      this.todo$.$pauseTimer.subscribe({
        next: (val) => {
          this.todo$.$updatedTodo.subscribe({
            next: (activeTodo) => {
              this.check()
              if (this.Todo.Id == activeTodo.Id) this.isPaused = val
            }
          })
        }
      });
  }

  check(){
    let activeTodo = localStorage.getItem('activeTodo');    
    if (activeTodo && this.Todo.Id == JSON.parse(activeTodo).Id) {
      this.Todo = JSON.parse(activeTodo)
      // this.pauseTimer();
    }
    // else
      // this.showTime = false
  }

  ngOnChanges(changes: SimpleChanges): void {
    let todo = changes['Todo'].currentValue
    if(todo){
    this.avatars = []
      if(todo.AssignedTo){
        this.avatars.push(
          {
            id: todo.AssignedTo?.Id || '', 
            image: todo.AssignedTo?.ProfileUrl ? 'data:image/png;base64,' + todo.AssignedTo?.ProfileUrl : '', 
            name: todo.AssignedTo?.FirstName + ' ' + todo.AssignedTo?.LastName || ''
          }
        )
      }
    }

    if (changes['sections'] && this.sections) {
      this.sections = changes['sections'].currentValue;
      // this.progress = Math.ceil(this.sectionIndex / (this.sections - 1) * 100);
      this.setProgress(this.status)

      if (changes['sectionIndex']) {
        this.sectionIndex = changes['sectionIndex'].currentValue
        // this.progress = Math.ceil(this.sectionIndex / (this.sections - 1) * 100);
        this.setProgress(this.status)
      }
    }

  }

  setProgress(key: string){
    switch (key.toLowerCase()) {
      case 'todo':
        this.progress = 0
        break;
      case 'inprogress':
        this.progress = 30
        break;
      case 'review':
        this.progress = 50
        break;
      case 'completed':
        this.progress = 100
        break;
      case 'overdue':
        this.progress = 0
        break;
      default:
        this.progress = 80
        break;
    }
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

  onDelete(todoId: string) {
    this.confirmationDialog("Are you sure you want to delete this todo?", 'delete', todoId)
  }

  confirmationDialog(question: string, key: string, todo: string): void {
    const dialogRef = this.dialog.open(ConfirmationModal, {
      data: { question: question, key: key }
    });
    dialogRef.afterOpened().subscribe(() => {

    });
    dialogRef.afterClosed().subscribe(result => {

      console.log(result);
      if (result) {
        if (key == 'delete')
        this.subscriptions.add(
          this.store$.dispatch(TodoActions.removeTodo({ id: todo })));
  
      this.subscriptions.add(
        this.actions.pipe(ofType(TodoActions.removeTodoSuccess))
          .subscribe(data => {
            this.toastr.info('', data.message);
            // Remove card from array
            this.removeCard.emit(todo);
          }))
  
      this.subscriptions.add(
        this.actions.pipe(ofType(TodoActions.removeTodoFailure))
          .subscribe(data => { this.toastr.error('', 'Failed to delete!') }))
      } else {
        // Continue the todo in localstorage

      }
    })
  }

  onEdit(sprintId: string) {
    if (sprintId){
      let dialogConfig = new MatDialogConfig();
      dialogConfig.minHeight = '50vh';
      dialogConfig.maxHeight = '90vh';
      dialogConfig.minWidth = '30%';
      dialogConfig.maxWidth = '100%';
      dialogConfig.backdropClass = 'back-drop'
      dialogConfig.panelClass = 'custom-popup-child'
      dialogConfig.disableClose = true
      dialogConfig.data = { type: 'internal', sprintId: this.sprint, project: '' , edit: this.Todo}
  
      this.dialog.open(NewTodoComponent, dialogConfig)
      .afterClosed().subscribe((el) => {
        if(el){
          this.store$.dispatch(TodoStatusActions.fetchTodoStatusBySprintId({ sprintId: this.sprint }))
          // this.goBack();
        }
      })
    }
      // this.router.navigate([`/suite/pkg/project/edit-todo/${sprintId}`])
  }

  isPaused: boolean = true;

  playTimer(todo: TodoModel){
    if(todo.TodoStatus == 'Todo' || todo.TodoStatus == 'OverDue') this.updateTodoStatus(todo)
    else this.todo$.playTimer(todo)
  }

  pauseTimer(){
    this.todo$.pauseTimer()
  }

  updateTodoStatus(todo: any) {
    this.todo$.updateTodoStatus(todo.Id, todoStatus.INPROGRESS)
    .pipe(takeUntil(this.unsubscribe))
    .subscribe((res: any) =>{
      if(res['ResponseCode'] == '200'){
        this.toastr.success('Status Changed Successfully')
        var newtodo = {...todo, 'TodoStatus' : todoStatus.INPROGRESS}
        this.todo$.playTimer(newtodo)
        this.store$.dispatch(TodoStatusActions.fetchTodoStatusBySprintId({ sprintId: this.sprint }))
      }
    })
  }

  checkExist(){
    let stat
    this.store$.select(TodoActions.selectTodoById(this.Todo.Id))
    .subscribe((tod) => tod ? stat = true : stat = false)
    return stat
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }

}
