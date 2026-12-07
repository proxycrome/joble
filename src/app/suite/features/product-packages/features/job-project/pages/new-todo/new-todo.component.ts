import { CommonModule } from '@angular/common';
import { Component, Inject, ViewChild, type OnInit } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { Observable, Subject, takeUntil } from 'rxjs';
import { selectCurrentUserCompany } from '@store/auth.store';
import { MAT_DIALOG_DATA, MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material/dialog';
import * as SprintActions from '@store/sprint.store';
import * as TodoActions from '@store/todo.store';
import * as TodoStatusActions from '@store/todo-status.store';
import * as moment from 'moment';
import { DateHelper } from 'src/app/suite/features/shared/helpers/data.helper';
import { SprintTag } from 'src/app/suite/features/shared/models/project/tag.model';
import { MatChipEditedEvent, MatChipInputEvent } from '@angular/material/chips';
import { ENTER, COMMA, SPACE } from '@angular/cdk/keycodes';
import { AddTeamMembersComponent } from '../../../pp-components/add-team-members/add-team-members.component';
import { getRandomColor } from 'src/app/suite/features/shared/helpers/functions.helpers';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';
import { UserService } from 'src/app/suite/features/shared/services/user.service';
import { environment } from 'src/environments/environments';
import { ChooseTeamComponent } from '../../../pp-components/choose-team/choose-team.component';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import { MatSelect } from '@angular/material/select';
import { DateRange } from '@angular/material/datepicker';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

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
    tags: any[];
    isDropdownOpen?: boolean;
    isAM?: boolean;
    isPriorityDropdownOpen?: boolean;
    selectedTeamMemberAvatars: IAvatar[];
    showTimeEstimate?: boolean;
    duration?: any;
    showAssigneeComponent?: boolean;
    openTag?: boolean;
    editingTag?: any
}

@Component({
    selector: 'app-new-todo',
    templateUrl: './new-todo.component.html',
    styleUrls: ['./new-todo.component.scss'],
})
export class NewTodoComponent implements OnInit {
    imgBaseUrl: string = environment.assetsImagesBaseUrl;
    private unsubscribe: Subject<void> = new Subject();
    currentUser: any;
    maxDate: any;
    minDate: any;
    todoSummary: string = '';
    dateerror: any;
    todoDescription = '';
    readonly separatorKeysCodes = [ENTER, COMMA, SPACE] as const;
    step: number = 1;

    created$: Observable<any>;
    hasError$: Observable<any>;
    createdUpdate$: Observable<any>;
    hasErrorUpdate$: Observable<any>;

    private extraTime: number = 30

    // startDate: Date = moment(new Date()).add(this.extraTime, 'm').toDate();
    // dueDate: Date = moment(new Date()).add(this.extraTime * 2, 'm').toDate();
    startDate: string = moment(new Date()).add(this.extraTime, 'm').toISOString();
    dueDate: string = moment(new Date()).add(1, 'd').toISOString();
    startTime: Date = moment(new Date()).add(this.extraTime, 'm').toDate();
    dueTime: Date = moment(new Date()).add(this.extraTime * 2, 'm').toDate();
    todoTagsFromApi: any[] = []
    companyUser: any;
    todoStartDate!: string;
    todoEndDate!: string;
    todoDuration: any;
    selectedSprint: any;
    status: string = '';
    priority: string = ' ';
    filesArray: any = [];
    createSuccessful: boolean = false;
    userLists: any = [];
    teamLists: any = [];
    base64Array: any = [];
    selectedTeamMemberAvatars: IAvatar[] = [];
    selectedTeamsAvatars: IAvatar[] = [];
    selectedExternalMemberAvatars: string[] = [];
    recentlyCreatedTodo: any;
    submitLoading: boolean = false;
    isTodoUpdated: boolean = false;

    showAssigneeComponent: boolean = false;
    isPriorityDropdownOpen: boolean = false;
    openTag: boolean = false;
    showTimeEstimate: boolean = false;
    isFloatingChartOpen: boolean = false;

    assigneeProfileHeight = 30;
    assigneeProfileWidth = 30;
    assigneeProfileFontSize = 12;

    tags: any[] = [];
    hoverIndex!: any;
    tagInputText: string = '';
    editingTag: boolean = false;

    duration: any;

    @ViewChild('prioritySelect') prioritySelect!: MatSelect;
    todoForm: FormGroup;

    constructor(
        private store$: Store,
        private actions$: Actions,
        private router: Router,
        private toastr: ToastrService,
        private user$: UserService,
        private dialog: MatDialog,
        private todoService: TodoService,
        private fb: FormBuilder,
        private dialogref: MatDialogRef<any>,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ) {
        this.todoForm = this.fb.group({
            todo_title: ['', Validators.required],
            todo_description: [''],
            time: [''],
            tag: [''],
        })

        this.user$.updateSelectedExternalMemberAvatars([])
        this.user$.$selectedExternalMemberAvatars.subscribe((value: string[]) => this.selectedExternalMemberAvatars = value)

        this.store$.select(selectCurrentUserCompany)
            .pipe(takeUntil(this.unsubscribe))
            .subscribe(comp => {
                this.currentUser = comp?.user
                this.companyUser = comp
                if (comp)
                    this.store$.dispatch(SprintActions.fetchSprintTags({ TenantId: comp?.UserId }));
            });
        this.created$ = this.actions$.pipe(ofType(TodoActions.addTodoSuccess));
        this.hasError$ = this.actions$.pipe(ofType(TodoActions.addTodoFailure));

        this.createdUpdate$ = this.actions$.pipe(ofType(TodoActions.updateTodoSuccess));
        this.hasErrorUpdate$ = this.actions$.pipe(ofType(TodoActions.updateTodoFailure));
    }

    ngOnInit(): void {
        console.log(this.data, 'i am data passed to this modal')
        this.getStatuses();
        this.onDateChange();
        //this.fetchTenantTags();

        if (this.data.type != 'free') {
            this.getSprint()
        }
        if (this.data?.edit) {
            // this.setTodoData()
        }
    }


    getStatuses() {
        //console.log('get status kicks in');
        this.todoDuration = this.data?.edit?.Duration || this.onDateChange();
        switch (this.data?.edit?.Priority) {
            case 0:
                this.priority = 'Low';
                break;
            case 1:
                this.priority = 'Medium';
                break;
            case 2:
                this.priority = 'High';
                break;
            default:
                this.priority = 'Low';
        }

        // Set status
        this.status = this.data?.edit?.TodoStatus || 'Todo';
        //console.log(this.status, 'i am status')
    }

    // setTodoData() {
    //     let todoData = this.data.edit
    //     this.todoDescription = todoData.TodoDescription
    //     this.todoSummary = todoData.TodoName
    //     this.startDate = new Date(todoData?.StartDateAndTime)
    //     this.dueDate = new Date(todoData?.EndTime)
    //     this.startTime = new Date(todoData?.StartDateAndTime)
    //     this.dueTime = new Date(todoData?.EndTime)
    //     this.status = todoData.TodoStatus
    //     this.priority = todoData.Priority == 0 ? 'Low' : todoData.Priority == 1 ? 'Medium' : todoData.Priority == 2 ? 'High' : 'Low'
    //     let assignedto = todoData.AssignedTo
    //     if (assignedto) {
    //         let avatar: IAvatar = {
    //             name: assignedto.FirstName + ' ' + assignedto.LastName,
    //             id: assignedto.Id,
    //             image: assignedto.ProfileUrl ? 'data:image/png;base64,' + assignedto.ProfileUrl : ''
    //         }
    //         //   this.user$.selectedTeamMemberAvatars.next([avatar])
    //         this.userLists.push(avatar)
    //         this.selectedTeamMemberAvatars.push(avatar)
    //     }
    //     this.onDateChange()
    // }

    getSprint() {
        this.store$.select(SprintActions.selectSprintById(this.data.sprintId)).subscribe((sprint: any) => {
            this.selectedSprint = sprint
            this.maxDate = new Date(sprint.EndDate)
            this.minDate = new Date(sprint.StartDate)
        });
    }

    validateForm() {
        let time = moment(this.startDate).isSameOrAfter(this.dueDate)

        if (time) {
            this.toastr.warning('End date cannot be same or before start date', 'Invalid Form');
            return false
        } else if (this.todoForm.invalid) {
            this.toastr.warning('Enter a title', 'Form is Incomplete');
            return false;
        } else if (!this.selectedTeamMemberAvatars.length) {
            this.toastr.warning('Select a Member', 'Form is Incomplete');
            return false;
        } else if (!this.duration) {
            this.toastr.warning('Enter a Time estimate', 'Form is Incomplete');
            return false;
        }
        else return true;
    }

    onDateChange() {
        this.dateerror = false;
        this.todoStartDate = `${moment(this.startDate).toISOString()?.split('T')[0]
            }T${moment(this.startTime).toISOString()?.split('T')[1]}`;

        this.todoEndDate = `${moment(this.dueDate).toISOString()?.split('T')[0]}T${moment(this.dueTime).toISOString()?.split('T')[1]
            }`;

        console.log('Start Date:', this.todoStartDate);
        console.log('End Date:', this.todoEndDate);

        let dateDiff = new DateHelper().dateDiff(this.todoStartDate, this.todoEndDate)
        if (dateDiff == 'illegal' || dateDiff == 'invalid') {
            this.dateerror = true
            this.toastr.warning('End Date must be ahead of the Start Date', 'Not Allowed');
        }
        this.todoDuration = dateDiff
        return dateDiff;
    }

    fetchTenantTags() {
        this.actions$.pipe(ofType(SprintActions.fetchSprintTagsSuccess))
            .pipe(takeUntil(this.unsubscribe))
            .subscribe((res) => {
                let tags = res.tags.map((tag: SprintTag) => ({ name: tag.Id, value: tag.TagName }))
                if (!this.todoTagsFromApi.length) this.todoTagsFromApi = tags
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

    onSubmit() {
        let membersIds: string[] = this.selectedTeamMemberAvatars.map((a: IAvatar) => a.id) || [];
        let teamIds: string[] = this.selectedTeamsAvatars.map((a: IAvatar) => a.id) || [];
        let externalMember = this.selectedExternalMemberAvatars || []

        let isValid = this.validateForm();

        if (isValid) {
            let todo: any = {
                'TodoSummary': this.todoForm.get('todo_title')?.value,
                'StartDateAndTime': this.startDate,
                'EndTime': this.dueDate,
                'DueDate': this.dueDate,
                'Status': this.status,
                'Priority': this.priority,
                'TeamId': [],
                'SprintId': this.data.type == 'free' ? '' : this.data.sprintId,
                'Application': 'Joble',
                'IsMeasurable': false,
                'UserId': this.currentUser?.Id || '',
                TimeEstimate: `${this.duration?.hours}h ${this.duration?.minutes}m`
                // TimeEstimate: this.getTimeEstimate(this.estimatedDuration),
            }

            const formData: FormData = new FormData();
            Object.keys(todo).forEach((k) => {
                formData.append(`${k}`, `${todo[k]}`);
            });

            if (this.todoForm.get('todo_description')?.value) formData.append('TodoDescription', this.todoForm.get('todo_description')?.value)
            membersIds.forEach(tag => { formData.append('MemberIds', tag || '') })
            externalMember.forEach(tag => { formData.append('ExternalTeamMembers', tag || '') })
            this.tags.forEach(tag => { formData.append('TagIds', tag.value) })

            for (let i = 0; i < this.filesArray.length; i++) {
                formData.append('UploadFile', this.filesArray[i])
            }
            this.submitLoading = true
            this.store$.dispatch(TodoActions.addTodo({ todo: formData, sprintId: this.data.sprintId }));
            this.created$.pipe(takeUntil(this.unsubscribe)).subscribe({
                next: ({ todo }) => {
                    this.submitLoading = false;
                    this.recentlyCreatedTodo = todo;
                    this.toastr.info('Todo created successfully!', 'To-do Created!')
                    this.store$.dispatch(TodoActions.fetchTodosByUserId({ userId: this.currentUser['Id'], page: {startDate: '', pageNumber: 1, pageSize: 100, statusParam: '', app: 'Joble', strictStartDate: false } }))
                    if (this.data.type == 'internal') {
                        this.dialogref.close('success')
                        return
                    }
                    if (this.data.type != 'free') {
                        setTimeout(() => {
                            this.createSuccessful = true;
                            // this._ui.toggleBackdropVisibility(true);
                        }, 10);
                    } else {
                        // this._ui.toggleBackdropVisibility(true);
                        // this.router.navigateByUrl('/suite/pkg/project/todo-dashboard')
                        this.dialogref.close()
                    }
                }
            })

            /* this.hasError$.pipe(takeUntil(this.unsubscribe)).subscribe({
                next: (p) => {
                    this.submitLoading = false
                    this.toastr.error(p.err.error.ResponseMessage || p.err.error, 'Failed to Create')
                    //  this.toastr.error('An issue occurred, try again', 'Failed to Create');
                }
            }) */
            this.hasError$.pipe(takeUntil(this.unsubscribe)).subscribe({
                next: (p) => {
                    this.submitLoading = false;
                    console.log(p);
                    if (p.err.statusText === "Unknown Error") {
                        this.toastr.info('Todo created successfully!')
                        this.dialogref.close('success')
                        return
                        //this.router.navigate(['/suite/pkg/project/todo-dashboard'], { replaceUrl: true });
                    } else {
                        this.toastr.error(p.err.error.ResponseMessage || p.err.error, 'Failed to Create');
                    }
                }
            });
        }
    }

    update() {
        let membersIds: string[] = this.selectedTeamMemberAvatars.map((a: IAvatar) => a.id) || [];
        let externalMember = this.selectedExternalMemberAvatars || [];
        let teamIds: string[] = this.selectedTeamsAvatars.map((a: IAvatar) => a.id) || [];

        let isValid = this.validateForm();

        if (isValid) {
            let todo: any = {
                'TodoSummary': this.todoSummary,
                'StartDateAndTime': this.todoStartDate,
                'EndTime': this.todoEndDate,
                'DueDate': this.todoEndDate,
                'Status': this.status,
                'Priority': this.priority,
                'TeamId': teamIds[0],
                'SprintId': this.data.type == 'free' ? '' : this.data.sprintId,
                'Application': 'Joble',
                'IsMeasurable': false,
                'UserId': this.currentUser?.Id || '',
            }

            const formData: FormData = new FormData();
            Object.keys(todo).forEach((k) => {
                formData.append(`${k}`, `${todo[k]}`);
            });

            if (this.todoDescription) formData.append('TodoDescription', this.todoDescription)
            membersIds.forEach(tag => { formData.append('MemberIds', tag || '') })
            externalMember.forEach(tag => { formData.append('ExternalTeamMembers', tag || '') })
            this.todoTagsFromApi.forEach(tag => { formData.append('TagIds', tag.name) })

            for (let i = 0; i < this.filesArray.length; i++) {
                formData.append('UploadFile', this.filesArray[i])
            }

            this.submitLoading = true

            this.store$.dispatch(TodoActions.updateTodo({ update: formData, id: this.data.edit.Id }));
            this.createdUpdate$.pipe(takeUntil(this.unsubscribe)).subscribe({
                next: ({ todo }) => {
                    this.submitLoading = false
                    this.toastr.info('Todo update successfully!', 'To-do Updated!')
                    this.todoService.changeIsUpdateTodo(true);
                    this.recentlyCreatedTodo = todo;
                    if (this.data.type == 'internal') {
                        if (this.data.sprintId) {
                            this.store$.dispatch(TodoStatusActions.fetchTodoStatusBySprintId({ sprintId: this.data.sprintId }))
                            this.store$.dispatch(TodoActions.fetchTodosBySprintId({
                                sprintId: this.data.sprintId, page: {
                                    pageNumber: 1,
                                    pageSize: 100
                                }
                            }))
                        }
                        this.dialogref.close('success')
                        return
                    }
                    if (this.data.type != 'free') {
                        setTimeout(() => {
                            this.createSuccessful = true;
                        }, 10);
                    } else {
                        this.dialogref.close()
                    }
                }
            })

            this.hasErrorUpdate$.pipe(takeUntil(this.unsubscribe)).subscribe({
                next: (p) => {
                    this.submitLoading = false
                    this.toastr.error(p.ResponseMessage || p.err.error, 'Failed to Create')
                    //  this.toastr.error('An issue occurred, try again', 'Failed to Create');
                }
            })
        }
    }

    openMembersDialog() {
        let dialogConfig = new MatDialogConfig();
        dialogConfig.minHeight = '50vh';
        dialogConfig.maxHeight = '90vh';
        dialogConfig.width = '30%';
        // dialogConfig.maxWidth = '100%';
        dialogConfig.backdropClass = 'back-drop'
        dialogConfig.panelClass = 'custom-popup-child'
        dialogConfig.data = { userlist: this.userLists }

        this.dialog.open(AddTeamMembersComponent, dialogConfig)
            .afterClosed().subscribe((el: any) => {
                if (el) {
                    // this.dataList = el
                    this.userLists = el
                    let avatar = this.userLists.map((data: any) => ({ image: data.photoURL, id: data.Id, name: data.name }));
                    this.selectedTeamMemberAvatars = avatar
                }
            })
    }

    openTeamsDialog() {
        let dialogConfig = new MatDialogConfig();
        dialogConfig.minHeight = '50vh';
        dialogConfig.maxHeight = '90vh';
        dialogConfig.width = '30%';
        // dialogConfig.maxWidth = '100%';
        dialogConfig.backdropClass = 'back-drop'
        dialogConfig.panelClass = 'custom-popup-child'
        dialogConfig.data = this.teamLists

        this.dialog.open(ChooseTeamComponent, dialogConfig)
            .afterClosed().subscribe((el: any) => {
                if (el) {
                    // this.dataList = el
                    this.teamLists = el
                    let avatar = this.teamLists.map((data: any) => ({ image: '', id: data.id, name: data.name }));
                    this.selectedTeamsAvatars = avatar
                }
            })
    }

    recieveFiles(files: any) {
        if (files) {
            this.filesArray = Array.from(files)
            for (let index = 0; index < files.length; index++) {
                const file = files[index];
                this.base64Array.push(file)
            }
        }
    }

    nextStep(control: string) {
        this.close();

        if (this.recentlyCreatedTodo?.Id) {
            if (control === 'backToTodos')
                this.router.navigate(['/suite/pkg/project/sprint/' + this.recentlyCreatedTodo.SprintProjectId]);

            else if (control === 'goToProject')
                this.router.navigate(['/suite/pkg/project/project-dashboard/' + this.recentlyCreatedTodo.ProjectMgmt_ProjectId]);
        }
    }

    checkStep() {
        // if (this.validateForm()) {
        //     this.step = 2
        // }
        let membersIds: string[] = this.selectedTeamMemberAvatars.map((a: IAvatar) => a.id) || [];

        let todo: any = {
            'TodoSummary': this.todoForm.get('todo_title')?.value,
            'StartDateAndTime': this.startDate,
            'EndTime': this.dueDate,
            'DueDate': this.dueDate,
            'Status': this.status,
            'Priority': this.priority,
            'TeamId': [],
            'SprintId': this.data.type == 'free' ? '' : this.data.sprintId,
            'Application': 'Joble',
            'IsMeasurable': false,
            'UserId': this.currentUser?.Id || '',
            TimeEstimate: `${this.duration?.hours}h ${this.duration?.minutes}m`
            // TimeEstimate: this.getTimeEstimate(this.estimatedDuration),
            // TagIds: this.tags.map(e => e.value)
        }

        console.log(todo, membersIds);
    }

    close() {
        this.dialogref.close()
    }

    isButtonDisabled(): boolean {
        // Disable the button if any of the fields is empty
        return !this.todoDuration || !this.status || !this.priority;
    }

    ////////////////////////////////////////////////////////////////////////

    showAssignee() {
        this.showAssigneeComponent = !this.showAssigneeComponent
        this.isPriorityDropdownOpen = false
        this.openTag = false
        this.showTimeEstimate = false
        // this.selectedIndex = this.selectedIndex === index ? null : index;
    }

    selectMember(event: any) {
        this.selectedTeamMemberAvatars = [];
        let avatar: IAvatar = {
            image: event.profilePicURL,
            id: event.id,
            name: event.fullName,
        };
        // this.teamMember = avatar;
        this.selectedTeamMemberAvatars.push(avatar);
    }

    closeAssigneeComponent() {
        this.showAssigneeComponent = false;
    }

    // searchTag(key: string) {

    // }
    searchTag: string = '';

    openTagComponent(event: MouseEvent) {
        event.stopPropagation(); // Prevent the click event from bubbling up
        this.openTag = !this.openTag;
        this.showTimeEstimate = false;
        this.showAssigneeComponent = false;
    }

    openEditTag(tag: string, event: MouseEvent) {
        this.tagInputText = tag;
        this.editingTag = true;
        this.openTagComponent(event);
    }

    removeTagByIndex(todo: any, index: number) {
        todo.splice(index, 1);
    }

    closeTag() {
        this.openTag = false;
        this.tagInputText = '';
    }

    onTagEnter(event: any) {
        this.tags.push(event);
        this.tagInputText = ''
        this.todoForm.get('tag')?.reset('')
        this.searchTag = ''
    }

    onEditTagEnter(event: any) {
        const value = event;
        const index = this.tags.indexOf(this.tagInputText);
        if (index >= 0) {
            if (value) {
                this.tags[index] = value;
            } else {
                this.tags.splice(index, 1);
            }
        }
        this.editingTag = false;
        // this.cdr.detectChanges();
    }

    openPriorityDropdown() {
        this.openTag = !this.openTag;
        this.showTimeEstimate = false;
        this.showAssigneeComponent = false;
        this.isPriorityDropdownOpen = !this.isPriorityDropdownOpen;
        // this.prioritySelect.open();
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

    onPriorityClosed() {
        this.isPriorityDropdownOpen = false;
    }

    selectPriority(priority: string) {
        this.priority = priority;
    }

    showTimeEstimation(event: MouseEvent) {
        event.stopPropagation();
        this.openTag = false;
        this.showAssigneeComponent = false;
        this.showTimeEstimate = true;
    }

    closeTimeEstimate() {
        this.showTimeEstimate = false;
    }

    onTimeEstimateFinalized(event: any) {
        this.duration = event;
        setTimeout(() => {
            this.showTimeEstimate = false;
        }, 200);
    }

    getStartandDueDateRange(startDate: string, dueDate: string) {
        return new DateRange(
            startDate ? new Date(startDate) : null,
            dueDate ? new Date(dueDate) : null
        );
    }

    setStartandDueDate(event: DateRange<Date | null | undefined>) {
        const isoFormat = 'YYYY-MM-DDTHH:mm:ss';
        const startDate = event.start ? moment(event.start).format(isoFormat) : '';
        const dueDate = event.end ? moment(event.end).format(isoFormat) : '';
        this.startDate = startDate;
        this.dueDate = dueDate;

        let time = moment(this.startDate).isSameOrAfter(this.dueDate)
        if (time) {
            this.toastr.warning('End date cannot be same or before start date', 'Invalid Form');
            return
        }
    }

    invalidDuration: boolean = false;
    timeDilations: string[] = ['s', 'm', 'h', 'd', 'w']
    estimatedDuration: string = ''
    time: string = '';

    formatDuration(dur: string) {
        if (dur) {
            let isValid = dur[0].match(/^\d+/)
            if (isValid) {
                this.invalidDuration = false
                let num: any = []
                let d: any = []
                let dil: string = ''

                dur.split(' ').map((cell: string) => {
                    cell.split('').filter((t, i) => {
                        if (t.match(/^\d+/)) num.push(t)
                    })
                    let k = cell.split('').find((t, i) => {
                        if (this.timeDilations.includes(t)) {
                            dil = t
                            return t
                        } return false
                    })

                    if (dil) {
                        d.push(num.join('') + dil)
                        num = []
                    } else {
                        this.invalidDuration = true
                    }
                })
                this.estimatedDuration = d.join(' ')
                this.showTimeEstimate = true

                console.log(this.showTimeEstimate, this.invalidDuration);

            } else {
                this.invalidDuration = true
            }
        }
    }

    addaTag: string = ''

    pressEnter(et: KeyboardEvent) {
        if (this.searchTag) this.openTag = true
        if (this.searchTag.length && et.key == 'Enter') {
            this.addaTag = this.searchTag
        }
    }

    getTimeEstimate(est: string) {
        let durs = est.split(' ')
        let h = 0
        let m = 0

        durs.map((d, i) => {
            let num = parseFloat(d)
            let p = d[d.length - 1]
            switch (p) {
                case 'w':
                    h = h + Number((num * 168).toFixed())
                    m = m + Number(((num * 168 - h) * 60).toFixed())
                    break;
                case 'd':
                    h = h + Number((num * 24).toFixed())
                    m = m + Number(((num * 24 - h) * 60).toFixed())
                    break;
                case 'h':
                    h = h + num
                    break;
                case 'm':
                    m = m + num
                    break;
                case 's':
                    m = m + (num / 60)
                    break;
                default:
                    h = 0
                    m = 0
                    break;
            }
        })

        return `${h}h ${m}m`
    }
}
