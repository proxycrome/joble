import { TodoModel, todoStatus } from 'src/app/suite/features/shared/models/project/todo.model';
import { Component, ElementRef, EventEmitter, Input, Output, ViewChild, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { CdkDragDrop, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { environment } from 'src/environments/environments';
import { TodoStatusModel } from 'src/app/suite/features/shared/models/project/todo-status.model';
import { Store } from '@ngrx/store';
import * as TodoStatusActions from '@store/todo-status.store';
import * as AuthActions from '@store/auth.store';
import * as TodoActions from '@store/todo.store';
import { Subscription } from 'rxjs/internal/Subscription';
import { Actions, ofType } from '@ngrx/effects';
import { ToastrService } from 'ngx-toastr';
import { Update } from '@ngrx/entity';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import { ConfirmationModal } from 'src/app/suite/features/shared/modals/confirmation-modal/confirmation-modal.component';
import { MatDialog } from '@angular/material/dialog';
import * as moment from 'moment';
import { Subject, take, takeUntil } from 'rxjs';

@Component({
  selector: 'sprint-sections',
  templateUrl: './sprint-sections.component.html',
  styleUrls: ['./sprint-sections.component.scss']
})
export class SprintSectionsComponent implements OnChanges {
  private unsubscribe: Subject<void> = new Subject();

  @ViewChild('scrollLeft', { read: ElementRef }) scrollLeft!: ElementRef;
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;

  @Output() addTodo = new EventEmitter();
  @Input() fectedTodos: TodoModel[] = [];
  @Input() sprintId: string = '';
  @Input() sprint: any;

  private subscriptions: Subscription = new Subscription();

  defaultTodo: TodoModel = new TodoModel;

  @Input() sections: TodoStatusModel[] = []
  @Output() sectionsUpdated = new EventEmitter<TodoStatusModel[]>();
  sectionId: any;
  // { 
  //   Id: `1`,
  //   Status: "Default",
  //   SprintId: "",
  //   Sprint: null,
  //   todos: [],
  //   todoIds: [''],
  // }

  statusArray: any = ['Todo', 'InProgress', 'Review', 'Completed', 'OverDue']
  currentUser: any;

  constructor(private store$: Store,
    private actions: Actions,
    private todo$: TodoService,
    private dialog: MatDialog,
    private toastr: ToastrService) {
    this.store$
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((comp: any) => {
        this.currentUser = comp.user;
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['fectedTodos']) {
      this.sections.forEach(section => {
        section.todos = changes['fectedTodos'].currentValue;
        section.todoIds = [];

        changes['fectedTodos'].currentValue.forEach((cv: TodoModel) => {
          if (cv.TodoStatus === section.Status) section.todoIds.push(cv.Id);
        })
      })
    }
    if (changes['sections'] && this.fectedTodos.length) {
      this.sections.forEach(section => {
        section.todos = this.fectedTodos;
        section.todoIds = [];

        this.fectedTodos.forEach((cv: TodoModel) => {
          if (cv.TodoStatus === section.Status) section.todoIds.push(cv.Id);
        })
      })
    }
  }

  reset() {
    this.sections.forEach(section => {
      section.todos = this.fectedTodos;
      section.todoIds = [];

      this.fectedTodos.forEach((cv: TodoModel) => {
        if (cv.TodoStatus === section.Status) section.todoIds.push(cv.Id);
      })
    })
  }

  dropParent(event: CdkDragDrop<TodoStatusModel[]>, id: string) {
    console.log(event, id)
    // if (event.container.data.length) {
    if (event) {
      if (event.previousContainer === event.container) {
        moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      } else {
        transferArrayItem(
          event.previousContainer.data,
          event.container.data,
          event.previousIndex,
          event.currentIndex,
        );
      }

      let updatedStatusArr = [];

      for (let index = 0; index < event.container.data.length; index++) {
        updatedStatusArr.push({
          TodoId: event.container.data[index],
          Order: index,
          Status: status
        });
      }

      console.log(updatedStatusArr);
      // this.updateTodoOrderAndStatus(updatedStatusArr)
    }
  }

  drop(event: CdkDragDrop<string[]>, status: string) {
     console.log(event, status)
    // if (event.container.data.length) {
    if (event) {
      if (event.previousContainer === event.container) {
        moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
        let updatedStatusArr = [];

        for (let index = 0; index < event.container.data.length; index++) {
          updatedStatusArr.push({
            TodoId: event.container.data[index],
            Order: index,
            Status: status
          });
        }
        this.updateTodoOrderAndStatus(updatedStatusArr)
      } else {
        transferArrayItem(
          event.previousContainer.data,
          event.container.data,
          event.previousIndex,
          event.currentIndex,
        );
        this.updateTodoStatus(event.item.data, status)
      }

    }

  }

  updateTodoStatus(todo: any, status: string) {
    this.todo$.updateTodoStatus(todo, status)
      .subscribe((res: any) => {
        if (res['ResponseCode'] == '200') {
          this.toastr.success('Todo updated Successfully')
          this.store$.dispatch(TodoActions.fetchTodosByUserId({ userId: this.currentUser.Id, page: { pageNumber: 1, pageSize: 100, statusParam: '', app: 'Joble' } }))
        }
      })
  }

  updateTodoOrderAndStatus(updatedStatusArr: any[]) {
    this.store$.dispatch(TodoActions.updateTodoOrderAndStatus({ dataArr: updatedStatusArr }));

    this.subscriptions.add(
      this.actions.pipe(ofType(TodoActions.updateTodoOrderAndStatusSuccess))
        .subscribe(() => {
          console.log('Updated Section');
          this.toastr.info('Todo updated successfully', '');
          this.store$.dispatch(TodoActions.fetchTodosByUserId({ userId: this.currentUser.Id, page: { pageNumber: 1, pageSize: 100, statusParam: '', app: 'Joble' } }))
          // this.store$.dispatch(TodoStatusActions.fetchTodoStatusBySprintId({ sprintId: this.sprintId }))
        }))

    this.subscriptions.add(
      this.actions.pipe(ofType(TodoActions.updateTodoOrderAndStatusFailure))
        .subscribe(() => {
          this.toastr.error('Todo update failed', '');
          this.store$.dispatch(TodoStatusActions.fetchTodoStatusBySprintId({ sprintId: this.sprintId }))
        }))
  }

  addSection() {
    let time = moment(this.sprint.EndTime).isBefore()
    if (time) {
      this.toastr.error('Cannot add, Sprint is overdue')
      return
    }

    if (this.sprintId) {
      console.log(this.sprintId);
      console.log(this.sections, 'i am sections')

      if (this.sections[this.sections.length - 1].Status.toLowerCase() === 'default') {
        this.toastr.warning("There's already a section called Default", '');
        return;
      }

      this.store$.dispatch(TodoStatusActions.addTodoStatus({ todoStatus: ' ', sprintId: this.sprintId }));

      this.subscriptions.add(
        this.actions.pipe(ofType(TodoStatusActions.addTodoStatusSuccess),
          take(1)
        ).subscribe(({ todoStatus }) => {
          console.log(todoStatus, this.sections);

          this.toastr.info('Section added successfully', '');

          this.sections.push({
            Id: todoStatus.Id || `${this.sections.length + 1}`,
            Status: "Default",
            SprintId: todoStatus.SprintId || "",
            Sprint: null,
            todos: this.sections[0].todos,
            todoIds: [],
          });
          this.sectionsUpdated.emit(this.sections);

          setTimeout(() => {
            this.scrollLeft.nativeElement
              .scrollTo({ left: (this.scrollLeft.nativeElement.scrollLeft + 500), behavior: 'smooth' });
          }, 500);
        }))
    }
  }

  deleteSection(id: string) {
    console.log(id);

    if (id && id.length > 6) {
      this.store$.dispatch(TodoStatusActions.removeTodoStatus({ id }));

      this.subscriptions.add(
        this.actions.pipe(ofType(TodoStatusActions.removeTodoStatusSuccess))
          .subscribe(() => {
            console.log('Removed Section');

            this.toastr.info('Section removed successfully', '',);
            this.sections = this.sections.filter((sec: any) => sec.Id != id)
          }))
    }
  }


  // Shared with template
  cacheCurrentTitle = '';
  cacheProposedTitle = '';
  cachedSectionId = ''

  cacheSectionName(el: any, title: string, sectionId: string) {
    console.log(el.innerHTML.toUpperCase());
    this.cacheProposedTitle = el.innerHTML.toUpperCase();
    this.cacheCurrentTitle = title;
    this.cachedSectionId = sectionId;
  }

  update_CachedSectionName(el: any, sectionId: string, evt: any) {
    evt.stopPropagation();

    const sectionIndex = this.sections.findIndex(section => section.Id === sectionId);

    if (sectionIndex === -1) {
      console.error('Section not found!');
      return;
    }

    const updatedSection = {
      ...this.sections[sectionIndex],
      Status: el.innerHTML.toUpperCase(),
    };

    let todoStatus: Update<TodoStatusModel> = {
      id: sectionId,
      changes: {
        Status: el.innerHTML.toUpperCase(),
      }
    };

    this.sectionId = { section: sectionId, el: el, sectionIndex };  // Save the index for future updates

    this.confirmationDialog(
      "Are sure you wish to update this section name to " + el.innerHTML.toUpperCase(),
      'update',
      todoStatus
    );
  }

  confirmationDialog(question: string, key: string, todo: Update<TodoStatusModel>): void {
    const dialogRef = this.dialog.open(ConfirmationModal, {
      data: { question: question, key: key }
    });

    dialogRef.afterOpened().subscribe(() => {
      this.todo$.pauseTimer();
    });

    dialogRef.afterClosed().subscribe((result: boolean) => {
      if (result) {
        if (key == 'update') {
          this.store$.dispatch(TodoStatusActions.updateTodoStatus({ update: todo, statusId: this.sectionId.section }));

          this.subscriptions.add(
            this.actions.pipe(ofType(TodoStatusActions.updateTodoStatusSuccess))
              .subscribe((res: any) => {
                console.log('Updated Section');

                // Update the specific section in the `sections` array
                const sectionIndex = this.sectionId.sectionIndex;
                this.sections[sectionIndex].Status = this.sectionId.el.innerHTML.toUpperCase();

                // Emit updated sections
                this.sectionsUpdated.emit(this.sections);

                this.toastr.info('Section title updated successfully', '');
                this.clear_CachedSectionName(this.sectionId.el, this.sectionId.el.innerHTML);
              })
          );

          this.subscriptions.add(
            this.actions.pipe(ofType(TodoStatusActions.updateTodoStatusFailure))
              .subscribe(() => {
                this.toastr.error('Section title update failed', '');
                this.clear_CachedSectionName(this.sectionId.el, this.cacheCurrentTitle);
              })
          );
        } else {
          this.clear_CachedSectionName(this.sectionId.el, this.cacheCurrentTitle);
        }
      }
    });
  }

  clear_CachedSectionName(el: any, retainTitle: string) {
    this.cacheProposedTitle = '';
    this.cachedSectionId = '';
    // this.cacheCurrentTitle = '';

    el.innerHTML = retainTitle.toUpperCase();
  }



  shouldCreateTodo() {
    let time = moment(this.sprint.EndTime).isBefore()
    if (time) {
      this.toastr.error('Cannot add, Sprint is overdue')
      return
    }
    this.addTodo.emit()
  }

  resolveTodo(todoId: string, todoIndex: number, sectionIndex: number) {
    // console.log(todoId, sectionIndex)
    // console.log(this.sections[sectionIndex].todos)
    // console.log(this.sections[sectionIndex].todoIds)

    // if (this.sections[sectionIndex].todoIds.includes(todoId) && sectionIndex > 0) {
    //   this.sections[sectionIndex].todos = this.sections[0].todos;
    // }

    return this.sections[sectionIndex].todos.filter((todo: TodoModel) => todo.Id == todoId)[0];
  }

  removeCardFromSection(todoId: string, todoIndex: number, sectionIndex: number) {
    this.sections[sectionIndex].todoIds = this.sections[sectionIndex].todoIds.filter(id => id != todoId)
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe()
  }

  todoDetails(todoId: string, section: TodoStatusModel) {
    this.todo$.setTodoId(todoId);
    setTimeout(() => {
      this.todo$.updateTodoDetailCtrl(true);
      this.todo$.updateTodoDetailList({ selectedId: todoId, list: section.todos });
    }, 1000);
  }
}
