import { Component, Input } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environments';
import * as AuthActions from '@store/auth.store'
import * as ProjectActions from '@store/project.store'
import * as TodoActions from '@store/todo.store'
import * as SprintActions from '@store/sprint.store'
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Store } from '@ngrx/store';
import { ProjectModel } from 'src/app/suite/features/shared/models/project/project.model';
import { SprintModel } from 'src/app/suite/features/shared/models/project/sprint.model';
import { Actions, ofType } from '@ngrx/effects';
import { ConfirmationModal } from 'src/app/suite/features/shared/modals/confirmation-modal/confirmation-modal.component';

@Component({
  selector: 'app-todo-details',
  templateUrl: './todo-details.component.html',
  styleUrls: ['./todo-details.component.scss']
})
export class TodoDetailsComponent {
  @Input() Data: any;
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;

  private unsubscribe: Subject<void> = new Subject();

  startedWith_TodoId = '';
  currentTodo: any = {};
  todoList: any[] = [];
  sectionTodoIds: any[] = [];

  currentUser: any = {}
  userCompany: any = {}
  currentIndex: number = 0;

  todoProject: ProjectModel | any = new ProjectModel;
  todoSprint: SprintModel | any = new SprintModel;

  constructor(
    private todo$: TodoService, 
    private actions: Actions,
    private router: Router,
    private dialog: MatDialog,
    private toastr: ToastrService,
    private store$: Store) {
  }

  closeDialog() {
    this.todo$.updateTodoDetailCtrl2(false)
  }

  initTenantUser() {
    this.store$
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((comp: any) => {
         console.log(comp);
        
        this.userCompany = comp;
        this.currentUser = comp.user;
      });
  }

  listenForUpdate() {
    this.todo$.todoDetailList2
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((data: any) => {
         console.log(data);
        
        if (data['selectedId']) {
          this.startedWith_TodoId = data?.selectedId || '';
          this.currentTodo = data?.meta.meta;
          // this.sectionTodoIds = data?.sectionTodoIds || []
  
          // this.currentTodo = this.todoList.filter((t: any) => t.Id == this.startedWith_TodoId)[0];
          // this.currentIndex = this.todoList.map(t => t.Id).indexOf(this.currentTodo.Id)
  
          this.updateDeps();
        }
      })
  }

  updateDeps() {

    this.store$.select(ProjectActions.selectProjectById(this.currentTodo.ProjectMgmt_ProjectId))
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(proj => this.todoProject = proj)

    this.store$.select(SprintActions.selectSprintById(this.currentTodo.SprintProjectId))
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(sprint => this.todoSprint = sprint)
  }

  previousTodo() {
    this.currentIndex = this.todoList.map(t => t.Id).indexOf(this.currentTodo.Id)
     console.log(this.currentIndex);
    
    if (this.currentIndex > 0) {
      this.currentTodo = this.todoList[this.currentIndex - 1]
      this.currentIndex = this.todoList.map(t => t.Id).indexOf(this.currentTodo.Id)
      this.updateDeps()
    }
  }
  
  nextTodo() {
    this.currentIndex = this.todoList.map(t => t.Id).indexOf(this.currentTodo.Id)
     console.log(this.currentIndex);
    if (this.currentIndex < this.todoList.length - 1) {
      this.currentTodo = this.todoList[this.currentIndex + 1]
      this.currentIndex = this.todoList.map(t => t.Id).indexOf(this.currentTodo.Id)
      this.updateDeps()
    }
  }

  editTodo(todoId: string) {
    if (todoId)
    this.router.navigate(['/suite/pkg/project/edit-todo/'+todoId])
  }

  deleteTodo(todoId: string) {

      this.store$.dispatch(TodoActions.removeTodo({ id: todoId }));
  
      this.actions.pipe(ofType(TodoActions.removeTodoSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(data => { 
        this.toastr.info('', data.message);
    })
   
     this.actions.pipe(ofType(TodoActions.removeTodoFailure))
     .pipe(takeUntil(this.unsubscribe))
     .subscribe(data => { this.toastr.error('', 'Failed to delete!') })
  }

  completeTodo(todoId: string) {

    if (this.sectionTodoIds.includes(todoId)) {
      // Get all todos in the sprint section as the current todo
      let sectionTodosArr = this.todoList.filter(todo => this.sectionTodoIds.includes(todo.Id));
      let readyToPost = [];
      this.todo$.stopTimer();
      // Transform Data to API compatible structure
      for (let index = 0; index < sectionTodosArr.length; index++) {
        readyToPost.push({
          TodoId: sectionTodosArr[index].Id,
          Order: index,
          Status: sectionTodosArr[index].Id == this.currentTodo.Id ? 'Completed' : sectionTodosArr[index].TodoStatus
        }) ;
      }

       console.log(this.currentTodo.Id, readyToPost, this.todoList);
      if (readyToPost.length)
        this.store$.dispatch(TodoActions.updateTodoOrderAndStatus({ dataArr: readyToPost }));

        this.actions.pipe(ofType(TodoActions.updateTodoOrderAndStatusSuccess))
          .pipe(takeUntil(this.unsubscribe))
          .subscribe(() => { 
             console.log('Updated Section');
            this.toastr.info('Todo updated successfully', '');

            // Refetch Sprint to trigger section update
            this.store$.dispatch(TodoActions.fetchTodosBySprintId({ sprintId: this.todoSprint.Id, page:{
              pageNumber: 1,
              pageSize: 1000
            }   }))
        });
    
        this.actions.pipe(ofType(TodoActions.updateTodoOrderAndStatusFailure))
          .pipe(takeUntil(this.unsubscribe))
          .subscribe(() => { 
            this.toastr.error('Todo update failed', '');
        });
    }

    
  }

  reassignTodo() {

  }

  confirmationDialog(question: string, key: string, todoId: string): void {
    const dialogRef = this.dialog.open(ConfirmationModal, {
      data: { question, key }
    });
    dialogRef.afterOpened().subscribe(() => {
      this.todo$.updateTodoDetailCtrl2(false)
    });
    dialogRef.afterClosed().subscribe(result => {
       console.log(result);
      if (result && result['key'] == "complete") {
        this.completeTodo(todoId)
      } else if ((result && result['key'] == "delete" && todoId)) {
        this.deleteTodo(todoId)
      } else {
        this.todo$.updateTodoDetailCtrl2(true)
      }

    })
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }
}
