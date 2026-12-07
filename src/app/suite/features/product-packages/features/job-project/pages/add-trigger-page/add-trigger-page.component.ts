import {COMMA, ENTER} from '@angular/cdk/keycodes';
import { Component, EventEmitter, Inject, Output } from '@angular/core';
import { Validators } from '@angular/forms';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { Observable, Subject, takeUntil, tap } from 'rxjs';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';
import { createTriggerModel } from 'src/app/suite/features/shared/models/project/trigger.model';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { environment } from 'src/environments/environments';
import * as TriggerActions from '@store/trigger.store';
import { DateHelper } from 'src/app/suite/features/shared/helpers/data.helper';
import { ProjectModel } from 'src/app/suite/features/shared/models/project/project.model';
import * as projectActions from '@store/project.store';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TodoModel } from 'src/app/suite/features/shared/models/project/todo.model';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import * as TodoActions from '@store/todo.store';
import * as AuthActions from '@store/auth.store';
import { MatChipInputEvent } from '@angular/material/chips';

@Component({
  selector: 'add-trigger-page',
  templateUrl: './add-trigger-page.component.html',
  styleUrls: ['./add-trigger-page.component.scss']
})
export class AddTriggerPageComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
  private unsubscribe: Subject<void> = new Subject();
  forms: Array<{ date: Date | any; time: Date | any }> = [{ date: null, time: null }];

  private extraTime: number = 30
  separatorKeysCodes: number[] = [ENTER, COMMA];
  @Output() closePage = new EventEmitter<any>()
  
  triggerName = '';
  firstDate: Date = moment(new Date()).add(this.extraTime, 'm').toDate();
  secondDate: Date = moment(new Date()).add(this.extraTime*2, 'm').toDate();
  firstTime: Date = moment(new Date()).add(this.extraTime, 'm').toDate();
  secondTime: Date = moment(new Date()).add(this.extraTime*2, 'm').toDate();
  action!: string[];
  reason = '';
  reasons: string[] = [];
  project : any;
  todo : any;

  projects: any[] = [];
  todos: any[] = [];

  requireTriggerName = Validators.required;

  created$: Observable<any>;
  hasError$: Observable<any>;
  triggerActions = [
    {name: 'Email', value: 'Email'}, 
    {name: 'System Notification', value: 'System Notification'},
    {name: 'SMS', value: 'SMS'},
  ]


  todoLoading: boolean = false;
  totalResults = 10;
  pageNumber = 1;
  pageSize = 10;
  fectedTodosOriginal: any = [];
  allTodo: any = [];
  fectedTodos: TodoModel[] = [];
  currentUser: any = {};
  statusParam: string = '';

  constructor(private store$: Store, 
    private actions$: Actions, 
    private toastr: ToastrService,
    private _ui: UiStateService,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private todo$: TodoService,
  ) {

    
    const projectsArray = Array.isArray(this.data.data) ? this.data.data : [this.data.data];

    // Map over the array to restructure each project
    this.projects = projectsArray.map((project: any) => ({
      name: project.Id,
      value: project.Name,
      isBillable: project.IsBillable
    }));
    this.created$ = this.actions$.pipe(ofType(TriggerActions.addTriggerSuccess));
    this.hasError$ = this.actions$.pipe(ofType(TriggerActions.addTriggerFailure));

    /* this.store$.select(projectActions.selectAllProjects)
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(projects => this.projects = projects.filter(project => project != undefined)
    .map((project: ProjectModel) => ({ name: project.Id, value: project.Name, isBillable:project.IsBillable}))); */
    this.fetchTodosByStatus()
  }
  

    add(event: MatChipInputEvent): void {
      const value = (event.value || '').trim();
      // Add our fruit
      if (value) {
        this.reasons.push(value);
      }
      // Clear the input value
      event.chipInput!.clear();
  
      // this.inputControl.setValue(null);
    }

    remove(i: number): void {
      this.reasons.splice(i, 1);
    }
    
  onSubmit() {
    if (this.forms.length < 1) {
      this.toastr.warning('Please add a Trigger Sequence');
      return
    }
    let sequences;
    try {
      const arr = this.mergeDateTime(this.forms);
      sequences = arr;
    } catch (error) {
      console.log(error);
      this.toastr.error('Missing Trigger Sequence Date or Time');
      return 
    }

    // let isValid = this.triggerName && this.project;
    let isValid = this.triggerName;
    this.firstDate = new Date (this.firstDate.setTime(this.firstTime.getTime()))
    this.secondDate = new Date (this.secondDate.setTime(this.secondTime.getTime()))

    let _project = this.projects.find((project) => project.value == this.project)
    let _todo = this.todos.find((todo) => todo.value == this.todo)

    if (isValid) {
      let trigger: createTriggerModel = {
          TriggerName: this.triggerName,
          Reasons: this.reasons,
          TriggerDateAndTime: sequences,
          Action: (this.action.includes('Email')) ? 'Email' : 'Email',
          Email: this.action.includes('Email'),
          SMS: this.action.includes('SMS'),
          Notification: this.action.includes('System Notification'),
          ParticipantsIds: [],
          ProjectId: _project?.name || null,
          TodoId: _todo?.name || null,
      }
      
      this.store$.dispatch(TriggerActions.addTrigger({trigger}));
  
      this.created$.pipe(takeUntil(this.unsubscribe)).subscribe({
        next: ({ trig }) => {
          this.toastr.info('Trigger created successfully and will be displayed on your calender', 'Trigger Created');
          this.closePage.emit('Success')
          this.store$.dispatch(TriggerActions.fetchTriggers())
        }
      })
      
      this.hasError$.pipe(takeUntil(this.unsubscribe)).subscribe({
        next: (p) => {
          if (p.err?.error['ResponseCode'] == 400) {
            this.toastr.warning(p.err?.error['ResponseMessage'], 'Failed to Create');
          } else {
            this.toastr.error('An issue occurred, try again', 'Failed to Create');
          }
        }
      })
    }
  }

  mergeDateTime(data: any) {
    return data.map((item: any) => {
      if (!item.date || !item.time) throw new Error('Invalid date or time provided');
      let date = new Date(item.date);
      let time = new Date(item.time);

        // Set the hours, minutes, seconds, and milliseconds of the date to match the time
        date.setUTCHours(time.getUTCHours(), time.getUTCMinutes(), time.getUTCSeconds(), time.getUTCMilliseconds());
        return date;
    });
  }
  get anyProjectIsBillable(): boolean {
    return this.projects.some(project => project.IsBillable);
  }

  private options = [
    { value: 'Payment Due', name: 'PaymentDue' },
    { value: 'Project Due Date', name: 'ProjectDueDate' },
    { value: 'Project Overdue', name: 'ProjectOverdue' },
    { value: 'Todo Overdue', name: 'TodoOverdue' },
    { value: 'Personal', name: 'Personal' },
    { value: 'Generic', name: 'Generic' },
  ];

  getFilteredOptions() {
    if (this.anyProjectIsBillable) {
      return this.options;
    } else {
      // Filter out the first option if anyProjectIsBillable is false
      return this.options.filter(option => option.name !== 'PaymentDue' &&  option.name !== 'ProjectDueDate');
    }
  }

  close() {
    this.closePage.emit('Close')
  }

  updateAction(data: any, index?: number) {
    if(!this.action) this.action = [];
    if (!data.checked) {
      this.action = this.action.filter(action => action != data.source.value)
      return;
    }
    this.action.push(data.source.value);
  }

  updatePageNumber(pageNo: number) {
    this.pageNumber = pageNo;

    // this.fetchTodosByStatus(this.selectedTab);
  }
  fetchTodosByStatus() {
    this.store$.select(TodoActions.selectAllTodos).pipe(takeUntil(this.unsubscribe)).subscribe(e => {
      this.todos = e.map((todo: any) => ({
        name: todo.Id,
        value: todo.TodoName,
      }));
    })
  }

  addForm() {
    if (this.forms.length === 3) {
      this.toastr.warning('You have reach the maximum number Sequence');
      return
    }
    this.forms.push({ date: null, time: null });
  }

  updateDate(index: number, value: string) {
    this.forms[index].date = value;
  }

  updateTime(index: number, value: string) {
    this.forms[index].time = value;
  }

  getOrdinalLabel(index: number): string {
    const ordinals = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'];
    return ordinals[index] || `${index + 1}th`;
  }

  removeForm(index: number) {
    this.forms.splice(index, 1);
  }
  
}
