import { Component, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { environment } from 'src/environments/environments';
// NGRX
import { Actions, ofType } from '@ngrx/effects';
import { select, Store } from '@ngrx/store';
import * as UserActions from '@store/user.store';
import * as SprintActions from '@store/sprint.store';
import * as TodoActions from '@store/todo.store';
import * as TodoStatusActions from '@store/todo-status.store';
import * as TeamMemberActions from '@store/team-member.store';
// RXJS
import { map, Observable, Subject, Subscription, takeUntil } from 'rxjs';
import { SprintModel } from 'src/app/suite/features/shared/models/project/sprint.model';
import { DateHelper } from 'src/app/suite/features/shared/helpers/data.helper';
import { ToastrService } from 'ngx-toastr';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { selectSprintById } from '@store/sprint.store';
import { TodoModel } from 'src/app/suite/features/shared/models/project/todo.model';
import { TodoStatusModel } from 'src/app/suite/features/shared/models/project/todo-status.model';
import { GenericModalContainer } from 'src/app/suite/features/shared/modals/generic-modal-container/generic-modal-container.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ConfirmationModal } from 'src/app/suite/features/shared/modals/confirmation-modal/confirmation-modal.component';
import { TodoService } from 'src/app/suite/features/shared/services/todo.service';
import { selectCurrentUserCompany } from '@store/auth.store';
import { SprintTag } from 'src/app/suite/features/shared/models/project/tag.model';
import * as moment from 'moment';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { NewTodoComponent } from '../new-todo/new-todo.component';
import { PermissionsService } from 'src/app/suite/features/shared/services/permissions.service';
import { PermissionLists } from 'src/app/suite/features/shared/models/permissions.enum';
import { selectProjectById } from '@store/project.store';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { RightSidebarMenu } from 'src/app/suite/features/shared/models/menu/menu.interface';

@Component({
  selector: 'app-sprint-dashboard-page',
  templateUrl: './sprint-dashboard-page.component.html',
  styleUrls: ['./sprint-dashboard-page.component.scss']
})
export class SprintDashboardPageComponent implements OnDestroy {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;

  todoFilter_status = '';
  todoFilter_member = '';
  todoFilter_tags = '';
  todoFilter_startDate: Date = moment().subtract(7, 'days').toDate();
  todoFilter_dueDate: Date = moment().add(7, 'days').toDate();
  todoFilter_dueTime: Date = new Date();

  sprintDuration = '';
  userCompany: any = {}

  private subscriptions: Subscription = new Subscription();
  private unsubscribe: Subject<void> = new Subject();

  sprints: SprintModel[] = [];
  activeSprints: SprintModel[] = [];
  inactiveSprints: SprintModel[] = [];
  overdueSprints: SprintModel[] = [];

  adaptedSprints: any = {};
  adaptedSprintsKeys: any = [];

  sprint: SprintModel = new SprintModel;
  isLoading = false;

  sprintId: string = '';
  projectId: string = '';
  project: any;
  fectedTodos: TodoModel[] = []
  fectedTodosStatus: TodoStatusModel[] = [];
  customTodosStatus: TodoStatusModel[] = [];
  fectedTodosStatusFiltered: TodoStatusModel[] = [];

  filter_TodoStatuses: { key: string, value: string }[] = []
  sprintTagsFromApi: { name: string, value: string }[] = [];
  filter_TeamMembers: { key: string, value: string }[] = [];
  totalTimeTracked: number = 0;
  selectedSprintMembers: any = [];
  selectedUserToAvatar: any = [];
  members: any = [];
  triggersLength: number = 0;
  permissions = PermissionLists

  totalResults = 0;
  pageNumber = 1;
  pageSize = 50;
  isFloatingChartOpen: boolean = false;
  activeMenu: RightSidebarMenu | null = null;
  minDate!: Date;
  teamMembers!: any[];

  constructor(private store$: Store,
    private router: Router,
    private location: Location,
    private toastr: ToastrService,
    private notifier: NotifierService,
    private route: ActivatedRoute,
    private actions$: Actions,
    private dialog: MatDialog,
    private todo$: TodoService,
    private permission$: PermissionsService,
    private calendar$: MeetingService,
    private ui: UiStateService,
    private actions: Actions) {
    this.route.queryParams.subscribe(params => {
      this.projectId = params['project'];
    });
    this.route.params.subscribe((params) => {
      this.sprintId = this.route.snapshot.params['sprintId'];
      this.store$.select(selectProjectById(this.projectId)).subscribe((project: any) => this.project = project)
      this.store$.dispatch(TodoStatusActions.fetchTodoStatusBySprintId({ sprintId: this.sprintId }))

      this.subscriptions.add(
        this.actions.pipe(ofType(TodoStatusActions.fetchTodoStatusBySprintIdSuccess))
          .subscribe(({ result }) => {
            if (result['items']) {
              this.fectedTodosStatus = result['items'].map(res => ({ ...res, todoIds: [], todos: [] }));
              this.fectedTodosStatusFiltered = result['items'].map(res => ({ ...res, todoIds: [], todos: [] }));
              this.filter_TodoStatuses = this.fectedTodosStatus.map(todo => ({ key: todo.Id, value: todo.Status }));
              this.filter_TodoStatuses.unshift({ key: 'All', value: "All" })
              this.store$.dispatch(TodoActions.fetchTodosBySprintId({
                sprintId: this.sprintId, page: {
                  pageNumber: this.pageNumber,
                  pageSize: this.pageSize,
                }
              }))
            }
            else this.fectedTodos = [];
          }))

      this.subscriptions.add(
        this.actions.pipe(ofType(SprintActions.removeSprintSuccess))
          .subscribe(data => { this.fetchSprintsById() }))

      this.subscriptions.add(
        this.actions.pipe(ofType(TodoActions.fetchTodosBySprintIdSuccess))
          .subscribe(({ result }) => {
            this.totalResults = result.totalCount
            this.pageNumber = result.pageNumber

            if (result['items']) {
              this.fectedTodos = result['items'];
              this.fectedTodos = this.fectedTodos.filter(item => item !== null);
              console.log(this.fectedTodos, result);
              
              result['items'].map((el: any) => {
                this.totalTimeTracked = this.totalTimeTracked + moment(el.ActualTimeSpent).seconds()
                if (this.sprint) {
                  let newmem = []
                  newmem = this.sprint.memberIds ? [...this.sprint.memberIds] : []
                  if (el.AssignedTo) newmem.push(el.AssignedTo.Id)
                  this.sprint = Object.assign({}, this.sprint, { memberIds: newmem })
                  this.setSprintsData(this.sprint)
                }
              })
            }
            else this.fectedTodos = [];
          }))
      this.notifier.$isLoading.pipe(takeUntil(this.unsubscribe)).subscribe(loading => this.isLoading = loading);
    });

    this.fetchTenantTags();
    this.setMinDate();
    this.store$.select(TeamMemberActions.selectAllTeamMembers).pipe(takeUntil(this.unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.teamMembers = res.map((teamMember: any) => ({ key: teamMember.Id, value: `${teamMember.FirstName} ${teamMember.LastName}` }));
        }
      });

  }

  goBack() {
    this.location.back();
  }

  updatePageNumber(pageNo: number) {
    this.pageNumber = pageNo;

    // this.fetchTodosByStatus(this.selectedTab);
  }

  fetchSprintsById() {
    this.store$.select(selectSprintById(this.sprintId)).subscribe((sprint: any) => {
      if (sprint) this.setSprintsData(sprint)
      // else callApiFromSprint
    });
  }

  setSprintsData(sprint: any) {
    this.sprint = sprint;
    this.selectedSprintMembers = []
    if (this.sprint.memberIds) {
      sprint.memberIds.map((id: any) => {
        if (!this.selectedSprintMembers.find((e: any) => id == e.Id)) {
          let user = this.members.find((u: any) => u.Id == id)
          user ? this.selectedSprintMembers.push(user) : null
        }
      })
    } else if (this.sprint.SprintMembers) {
      this.selectedSprintMembers = [...this.sprint.SprintMembers]
    }
    let res = Object.assign([], this.selectedSprintMembers)

    this.filter_TeamMembers = res.map((teamMember: any) => ({ key: teamMember.Id, value: `${teamMember.FirstName} ${teamMember.LastName}` }));
    this.filter_TeamMembers.push({ key: 'All', value: 'All' })
    this.transformSelectedUserToAvatar()
  }

  transformSelectedUserToAvatar() {
    if (this.selectedSprintMembers.length) {
      let avatar = this.selectedSprintMembers.map((data: any) => ({ image: data.ProfilePictureUrl, id: data.Id, name: data?.FirstName + ' ' + data?.LastName }));

      // Remove duplicates
      let ids = new Set(avatar.map((d: IAvatar) => d.id));
      this.selectedUserToAvatar = [...avatar, ...this.selectedUserToAvatar.filter((d: any) => !ids.has(d.id) && d.id)];
    }
    else { this.selectedUserToAvatar = []; }
  }

  filterTodos(type: string) {
    if (type == 'status') {
      if (this.todoFilter_status != 'All') {
        this.fectedTodosStatus = this.fectedTodosStatusFiltered.filter((el: any) => el.Status == this.todoFilter_status)
      } else this.fectedTodosStatus = this.fectedTodosStatusFiltered
    }
  }

  filterByMember(selectedMemberName: string) {
    const teamMemberId = this.getTeamMemberId(selectedMemberName);
    this.store$.dispatch(TodoActions.fetchTodosBySprintId({
      sprintId: this.sprintId,
      page: {
        pageNumber: 1,
        pageSize: 50,
      },
      teamMemberIds: [teamMemberId?.key]
    })
    )
  }

  onDateChange() {
    if (this.todoFilter_startDate && this.todoFilter_dueDate) {
      let dateDiff = new DateHelper().dateDiff(this.todoFilter_startDate, this.todoFilter_dueDate)
      if (dateDiff) {
        if (dateDiff == 'illegal' || dateDiff == 'invalid')
          this.toastr.warning('End/Due Date must be ahead of Start Date', 'Invalid Timeline');
        else {
          this.sprintDuration = dateDiff;

          this.store$.dispatch(TodoActions.fetchTodosBySprintId({
            sprintId: this.sprintId,
            page: {
              startDate: moment(this.todoFilter_startDate + 'Z').toISOString(),
              endDate: moment(this.todoFilter_dueDate + 'Z').toISOString(),
              pageNumber: 1,
              pageSize: 50,
            }
          })
          )
        }

      }
    }
  }

  fetchTenantTags() {
    this.store$.select(selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(comp => {
        this.userCompany = comp;
        let tenantId: string = this.userCompany.tenant.Id;
        if (tenantId) {
          this.store$.dispatch(SprintActions.fetchSprintTags({ TenantId: tenantId }));
          this.getTriggers()
        }
      });

    this.actions$.pipe(ofType(SprintActions.fetchSprintTagsSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((res) => {
        this.sprintTagsFromApi = res.tags.map((tag: SprintTag) => ({ name: tag.Id, value: tag.TagName }))
      });

    this.store$.select(TeamMemberActions.selectAllTeamMembers)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((result) => {
        if (result.length) {
          this.members = result
          this.fetchSprintsById();
        }
      })
  }

  getTriggers() {
    this.calendar$.getTriggers(this.userCompany?.user.Id).pipe(takeUntil(this.unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.triggersLength = res.Data.length
        }
      })
  }

  createTodo() {
    let time = moment(this.sprint.EndTime).isBefore()
    if (time) {
      this.toastr.error('Cannot add, Sprint is overdue')
      return
    }
    if (this.sprintId) {
      let dialogConfig = new MatDialogConfig();
      dialogConfig.minHeight = '50vh';
      dialogConfig.maxHeight = '90vh';
      dialogConfig.minWidth = '30%';
      dialogConfig.maxWidth = '100%';
      dialogConfig.disableClose = true
      dialogConfig.backdropClass = 'back-drop'
      dialogConfig.panelClass = 'custom-popup-child'
      dialogConfig.data = { type: 'internal', sprintId: this.sprintId, project: '' }

      this.dialog.open(NewTodoComponent, dialogConfig)
        .afterClosed().subscribe((el) => {
          if (el) {
            this.store$.dispatch(TodoStatusActions.fetchTodoStatusBySprintId({ sprintId: this.sprintId }))
            // this.goBack();
          }
        })
    }
    // this.router.navigate(['/suite/pkg/project/add-todo/'+ this.sprintId]);

  }

  invokeModal(target: string): void {
    const dialogRef = this.dialog.open(GenericModalContainer, {
      data: { closeBtn: true, switch: target, data: this.project }
    });
    dialogRef.afterOpened().subscribe(() => {
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result == 'Success') this.getTriggers()
    })
  }

  confirmationDialog(question: string): void {
    const dialogRef = this.dialog.open(ConfirmationModal, {
      data: { question: question, key: 'Complete Sprint' }
    });
    dialogRef.afterOpened().subscribe(() => {
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result && result['key'] == "Complete Sprint") {
        this.store$.dispatch(SprintActions.updateSprintStatus({ sprintId: this.sprintId, status: 'Completed' }));

        this.listenForCompletion()
      }
    })
  }

  listenForCompletion() {
    this.subscriptions.add(
      this.actions.pipe(ofType(SprintActions.updateSprintStatusSuccess))
        .subscribe(data => {
          this.toastr.info('Sprint Completed Successfully', 'Completed')
          setTimeout(() => {
            this.router.navigate(['/suite/pkg/project/report/all'])
          }, 500);
        }))

    this.subscriptions.add(
      this.actions.pipe(ofType(SprintActions.updateSprintStatusFailure))
        .subscribe(data => { this.toastr.error('Sprint not completed', 'Action Failed'); }))
  }

  openTodoDetailsDialog() {
    this.todo$.updateTodoDetailCtrl(true)
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  checkPerm(perm: string) {
    return this.permission$.isPermitted(perm)
  }

  openChat(menu: RightSidebarMenu) {
    this.ui.changeIsFloatingChartOpen(!this.isFloatingChartOpen);
    if (menu === this.activeMenu) {
      this.activeMenu = null;
      this.ui.updateRightSidebar(false);
      return;
    }
    this.ui.updateRightSidebar(true);

    /* if (menu.name === 'Britney') {
      this.aiOnboardingService.changeStep(this.currentStep);
    } else {
      this.activeMenu = menu;
      localStorage.setItem(this.menuKey, JSON.stringify(menu));
    } */
  }

  onSectionsUpdated(updatedSections: TodoStatusModel[]) {
    // Update the smart component's section data
    this.fectedTodosStatus = [...updatedSections];
  }


  logSelection(event: any) {
    console.log('Selected member:', event);
  }

  setMinDate(): void {
    const date = new Date();
    date.setDate(date.getDate() - 100);
    this.minDate = date;
  }

  getTeamMemberId(value: string): { key: string, value: string } {
    return this.teamMembers.find((member) => member.value === value);
  }

}

