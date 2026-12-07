import { ChangeDetectorRef, Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { environment } from 'src/environments/environments';
// NGRX
import { Store } from '@ngrx/store';
import { createTodoModel, TodoModel } from 'src/app/suite/features/shared/models/project/todo.model';
import * as TodoActions from '@store/todo.store';
import * as SprintActions from '@store/sprint.store';
import { Actions, ofType } from '@ngrx/effects';
// RXJS
import { Observable, Subject, take, takeUntil } from 'rxjs';

import { ToastrService } from 'ngx-toastr';
import { DateHelper } from 'src/app/suite/features/shared/helpers/data.helper';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { SprintTag } from 'src/app/suite/features/shared/models/project/tag.model';
import { selectCurrentUser, selectCurrentUserCompany } from '@store/auth.store/auth.selectors';
import { CompanyModel } from 'src/app/suite/features/shared/models/company/company.model';
import { UserService } from 'src/app/suite/features/shared/services/user.service';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';
import * as moment from 'moment';
import { AnyFn } from '@ngrx/store/src/selector';
import { SprintModel } from 'src/app/suite/features/shared/models/project/sprint.model';
import {COMMA, ENTER, SPACE} from '@angular/cdk/keycodes';
import { MatChipEditedEvent, MatChipInputEvent } from '@angular/material/chips';


@Component({
  selector: 'app-add-todo-page',
  templateUrl: './add-todo-page.component.html',
  styleUrls: ['./add-todo-page.component.scss']
})
export class AddTodoPageComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
  private unsubscribe: Subject<void> = new Subject();
  readonly separatorKeysCodes = [ENTER, COMMA, SPACE] as const;

  private extraTime: number = 30

  todoName = '';
  todoSummary = '';
  todoDescription = '';
  startDate: Date = moment(new Date()).add(this.extraTime, 'm').toDate();
  dueDate: Date = moment(new Date()).add(this.extraTime*2, 'm').toDate();
  startTime: Date = moment(new Date()).add(this.extraTime, 'm').toDate();
  dueTime: Date = moment(new Date()).add(this.extraTime*2, 'm').toDate();
  todoDuration = '';
  tags = [];
  status = '';
  priority = '';

  todos: TodoModel[] = [];
  todoTagsFromApi: any[] = []

  created$: Observable<any>;
  hasError$: Observable<any>;

  sprintId: string = '';
  createSuccessful = false;
  recentlyCreatedTodo: TodoModel = new TodoModel;

  currentUser: any = {};
  userCompany: CompanyModel | any = new CompanyModel;

  selectedTeamMemberAvatars: IAvatar[] = [];
  selectedExternalMemberAvatars: string[] = [];

  base64Array: any = [];
  filesArray: any = [];
  uploadedFilesCount: number = 0;

  uploadProgress = 0;
  todoStartDate!: string;
  todoEndDate!: string;
  dateerror!: boolean;
  maxDate: any;
  minDate: any;

  constructor(
    private store$: Store, 
    private actions$: Actions, 
    private router: Router, 
    private location: Location, 
    private toastr: ToastrService,
    private user$: UserService,
    private _ui: UiStateService,
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute) {

    this.store$.select(selectCurrentUserCompany)
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(comp => {  console.log(comp); this.currentUser = comp?.user});

    this.fetchTenantTags();
    // Compute duration
    this.onDateChange();
    this.user$.updateSelectedExternalMemberAvatars([])
    this.user$.updateSelectedTeamMemberAvatars([])
    
    this.created$ = this.actions$.pipe(ofType(TodoActions.addTodoSuccess));
    this.hasError$ = this.actions$.pipe(ofType(TodoActions.addTodoFailure));

    if(this.route.snapshot.params['sprintId']) this.sprintId = this.route.snapshot.params['sprintId'];
    if(this.sprintId) this.fetchSprintsById()
    this.user$.$selectedTeamMemberAvatars.subscribe((value: IAvatar[]) => {
       console.log(value);
      this.selectedTeamMemberAvatars = value
    })
    this.user$.$selectedExternalMemberAvatars.subscribe((value: string[]) => this.selectedExternalMemberAvatars = value)
  }

  fetchSprintsById() {
    this.store$.select(SprintActions.selectSprintById(this.sprintId)).subscribe((sprint: any) => {
      console.log(sprint);
        this.maxDate = sprint.EndDate
        this.minDate = sprint.StartDate
      // else callApiFromSprint
    });
  }

   validateForm() {
    if (!this.todoSummary){
      this.toastr.warning('Enter Todo Summary', 'Form is Incomplete');
      return false;
    }else if(this.dateerror){
      this.onDateChange()
      return false; 
    }
    return true;
  }

  onSubmit() {
    let membersIds: string[] = this.selectedTeamMemberAvatars.map((a: IAvatar) => a.id) || [];
    let externalMember = [...this.selectedExternalMemberAvatars] //|| []

   let isValid = this.validateForm();

   if (isValid) {
     let todo: any = {
       'TodoSummary': this.todoSummary,
       'StartDateAndTime': this.todoStartDate,
       'EndTime': this.todoEndDate,
       'DueDate': this.todoEndDate,
       'Status': this.status,
       'Priority': this.priority,
       'SprintId': this.sprintId == 'free' ? '' : this.sprintId,
       'Application': 'Joble',
       'IsMeasurable': false,
       'UserId': this.currentUser?.Id || '',
     }

    //  'UploadFile': this.base64Array ? JSON.stringify(this.base64Array) : '',

     const formData: FormData = new FormData();
      Object.keys(todo).forEach((k) => {
        formData.append(`${k}`, `${todo[k]}`);
      });

      
     if(this.todoDescription)
     formData.append('TodoDescription', this.todoDescription) 

      membersIds.forEach(tag => {formData.append('MemberIds', tag || '')})
      externalMember.forEach(tag => {formData.append('ExternalTeamMembers', tag || '')})
      this.todoTagsFromApi.forEach(tag => {formData.append('TagIds', tag.name)})

      for (let i = 0; i < this.filesArray.length; i++) {
        formData.append('UploadFile', this.filesArray[i])
      }

      // for (let i = 0; i < membersIds.length; i++) {
      //   formData.append('MemberIds', JSON.stringify([membersIds[i]]))
      //  }

     this.store$.dispatch(TodoActions.addTodo({ todo: formData, sprintId: this.sprintId}));
 
     this.created$.pipe(takeUntil(this.unsubscribe)).subscribe({
       next: ({ todo }) => {
          console.log(todo);
        //  this.toastr.info('Todo was created successfully', 'Todo Created');
         this.recentlyCreatedTodo = todo;
        
         //  Clear persisted Team members from form
         this.user$.updateSelectedExternalMemberAvatars([]);
         this.user$.updateSelectedTeamMemberAvatars([]);
 
         if (this.sprintId) {
           setTimeout(() => {
            if(this.sprintId == 'free'){
             this._ui.toggleBackdropVisibility(true);
              this.router.navigateByUrl('/suite/pkg/project/todo-dashboard')
            }
            // Open Success Dialog and Backdrop
             this.createSuccessful = true;
             this._ui.toggleBackdropVisibility(true);

             // Upload Files
            //  this.uploadFiles();

            this.toastr.info('Todo created successfully!', 'To-do Created!')
           }, 10);
         }
       }
     })
     
     this.hasError$.pipe(takeUntil(this.unsubscribe)).subscribe({
       next: (p) => {
          console.log(p)
         this.toastr.error(p.err.error.ResponseMessage || p.err.error, 'Failed to Create')
        //  this.toastr.error('An issue occurred, try again', 'Failed to Create');
       }
     })
   }
  }

  closeDialog() {
    this.createSuccessful = false;
    this._ui.toggleBackdropVisibility(false);
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this.createSuccessful = false;
    this._ui.toggleBackdropVisibility(false);
   }

   openMembersDialog() {
    if (this.sprintId)
      this.router.navigate([`/suite/pkg/project/add-todo/${this.sprintId}/add-members`]);
    else this.router.navigate([`/suite/pkg/project/add-todo/add-members`]);
   }


  goBack() {
    this.location.back();
  }

  onDateChange() {
    console.log(this.startDate)
    console.log(this.dueDate)
    let curDate = new Date();

    if (this.startDate) {
      let dateDiff = new DateHelper().dateDiff(this.startDate, this.dueDate);
      
      if (dateDiff == 'illegal' || dateDiff == 'invalid') {
        this.startDate = new Date();
        this.toastr.warning('End Date must be ahead of the Start Date', 'Not Allowed');
        // return;D
      }
    }

    if (moment(this.startDate).isBefore(curDate)) {
      this.toastr.warning('Date cannot be in the past', 'Invalid Date');
      this.dateerror = true
      // console.log('Date Diff', dateDiff)

      // if (dateDiff) {
        // if (dateDiff == 'illegal' || dateDiff == 'invalid') 
          // this.toastr.warning('End/Due Date must be ahead of Start Date', 'Invalid Timeline');
        // else 
          // this.todoDuration = dateDiff;
      // }
    }else{
      this.dateerror = false
      this.todoStartDate = `${
        moment(this.startDate + ' Z').toISOString()?.split('T')[0]
      }T${moment(this.startTime + 'Z').toISOString()?.split('T')[1]}`;

      this.todoEndDate = `${moment(this.dueDate + ' Z').toISOString()?.split('T')[0]}T${
        moment(this.dueTime  + 'Z').toISOString()?.split('T')[1]
      }`;

      let dateDiff = new DateHelper().dateDiff(this.todoStartDate, this.todoEndDate)
      this.todoDuration = dateDiff
    }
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

  fetchTenantTags() {
    this.store$.select(selectCurrentUserCompany)
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(comp => {  console.log(comp); 
      this.userCompany = comp;

      let tenantId: string = this.userCompany.tenant.Id;

      if (tenantId)
        this.store$.dispatch(SprintActions.fetchSprintTags({ TenantId: tenantId }));
    });

    this.actions$.pipe(ofType(SprintActions.fetchSprintTagsSuccess))
    .pipe(takeUntil(this.unsubscribe))
    .subscribe((res) => {
      this.todoTagsFromApi = res.tags.map((tag: SprintTag) => ({ name: tag.Id, value: tag.TagName }))
    });
  }

  saveTagToApi(tagName: string) {
    // let tenantId = this.userCompany.tenant.Id;

    // if (tenantId) {
    //   this.store$.dispatch(SprintActions.createSprintTag({ TagName: tagName, TenantId: tenantId  }));

    //   this.actions$.pipe(ofType(SprintActions.createSprintTagSuccess))
    //     .pipe(takeUntil(this.unsubscribe))
    //     .subscribe((res) => { this.fetchTenantTags() });
    //   }
  }

  nextStep(control: string) {
    this.closeDialog();

    if (this.recentlyCreatedTodo?.Id) {
      if (control === 'backToTodos') 
        this.router.navigate(['/suite/pkg/project/sprint/'+this.recentlyCreatedTodo.SprintProjectId]);
      
      else if (control === 'goToProject')
        this.router.navigate(['/suite/pkg/project/project-dashboard/'+this.recentlyCreatedTodo.ProjectMgmt_ProjectId]);
    }
  }

  recieveFiles(files: any) {
    if (files) {
      this.filesArray = Array.from(files)
       console.log(this.filesArray);
      
      // this.base64Array.push(files)

      for (let index = 0; index < files.length; index++) {
        const file = files[index];
        this.base64Array.push(file)
       
          // let reader = new FileReader();  
          // reader.onload = async () => await this.base64Array.push(`${reader.result}`);
          // reader.readAsDataURL(file);
      }
    }
  }

  // *********** No Longer in Use **********
  uploadFiles() {
    // if (this.base64Array.length) {
    if (this.filesArray.length) {
      // if (this.uploadedFilesCount < this.base64Array.length) {
      if (this.uploadedFilesCount < this.filesArray.length) {

        // let newBase64 = this.base64Array[this.uploadedFilesCount];
        let file = this.filesArray[this.uploadedFilesCount];

        const formData: any = new FormData();
         
         console.log(file);
        if (file) {
          formData.append('UploadFile', `${file}`);

           console.log(formData.get('UploadFile'));
          
            
          // this.store$.dispatch(TodoActions.uploadTodoFile({ todoId: "21de72ed-3bc4-4d56-d8a3-08db27c94ce4", file: formData}));
          this.store$.dispatch(TodoActions.uploadTodoFile({ todoId: this.recentlyCreatedTodo.Id, file: formData}));

          this.actions$.pipe(ofType(TodoActions.uploadTodoFileSuccess))
          .pipe(takeUntil(this.unsubscribe), take(1))
          .subscribe((res) => { 
             console.log(res);
            this.uploadedFilesCount++;
            this.uploadProgress = Math.round((this.uploadedFilesCount/this.base64Array.length)*100);
            
             console.log(this.uploadProgress);
            this.cdr.detectChanges();

            setTimeout(() => {
              this.uploadFiles();
            }, 1000);
          });

          this.actions$.pipe(ofType(TodoActions.uploadTodoFileFailure))
          .pipe(takeUntil(this.unsubscribe), take(1))
          .subscribe((res) => { 

            this.toastr.warning('Some files did not upload!');
              setTimeout(() => this.resetFiles(), 2000);

            });
        } else setTimeout(() => this.resetFiles(), 2000);
          
        } else {
          setTimeout(() => this.resetFiles(), 2000);
          this.toastr.info('Todo created successfully!', 'To-do Created!')
      }
    }
  }

  resetFiles() {
    this.base64Array = []
    this.filesArray = []
    this.uploadedFilesCount = 0;
  }

  add(event: MatChipInputEvent) {
    const value = (event.value || '').trim();
    // Add our fruit
      if (value) {
        // this.phones.push(event.value);
        this.saveTagToApi(event.value)
      }
    // Clear the input value
    event.chipInput!.clear();
  }

  remove(fruit: any,){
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
}
