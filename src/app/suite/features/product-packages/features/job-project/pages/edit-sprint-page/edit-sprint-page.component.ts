import { ChangeDetectorRef, Component, NgZone, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { environment } from 'src/environments/environments';
// NGRX
import { Store } from '@ngrx/store';
import {
  createSprintModel,
  SprintModel,
} from 'src/app/suite/features/shared/models/project/sprint.model';
import * as SprintActions from '@store/sprint.store';
import { Actions, ofType } from '@ngrx/effects';
// RXJS
import { Observable, Subject, takeUntil } from 'rxjs';

import { ToastrService } from 'ngx-toastr';
import { DateHelper } from 'src/app/suite/features/shared/helpers/data.helper';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { SprintTag } from 'src/app/suite/features/shared/models/project/tag.model';
import {
  selectCurrentUser,
  selectCurrentUserCompany,
} from '@store/auth.store/auth.selectors';
import { CompanyModel } from 'src/app/suite/features/shared/models/company/company.model';
import { UserService } from 'src/app/suite/features/shared/services/user.service';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';
import * as moment from 'moment';
import { Update } from '@ngrx/entity';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { AddTeamMembersComponent } from '../../../pp-components/add-team-members/add-team-members.component';
import { selectAllTeamMembers } from '@store/team-member.store';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';
import { DateRange } from '@angular/material/datepicker';

@Component({
  selector: 'app-edit-sprint-page',
  templateUrl: './edit-sprint-page.component.html',
  styleUrls: ['./edit-sprint-page.component.scss'],
})
export class EditSprintPageComponent implements OnInit {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
  private unsubscribe: Subject<void> = new Subject();

  private extraTime: number = 30;

  sprintName = '';
  sprintSummary = '';
  sprintDescription = '';
  // startDate: Date = moment(new Date()).add(this.extraTime, 'm').toDate();
  // dueDate: Date = moment(new Date()).add(this.extraTime * 2, 'm').toDate();
  startDate: string = moment(new Date()).add(this.extraTime, 'm').toISOString();
  dueDate: string = moment(new Date()).add(1, 'd').toISOString();

  startTime: Date = moment(new Date()).add(this.extraTime, 'm').toDate();
  dueTime: Date = moment(new Date())
    .add(this.extraTime * 2, 'm')
    .toDate();
  sprintDuration = '';
  tags = [];
  status = '';
  priority = '';
  userLists: any = [];
  sprints: SprintModel[] = [];
  sprintTagsFromApi: any[] = [];

  created$!: Observable<any>;
  hasError$!: Observable<any>;

  projectId: string = '';
  createSuccessful = false;
  recentlyCreatedSprint: SprintModel = new SprintModel();

  currentUser: any = {};
  userCompany: CompanyModel | any = new CompanyModel();

  selectedTeamMemberAvatars: IAvatar[] = [];
  selectedExternalMemberAvatars: string[] = [];

  sprintId: string = '';
  sprintData: SprintModel = new SprintModel();
  companyUser: any;
  isEditing: boolean = false;
  avatars: any;
  allMembers: TeamMemberModel[] = [];

  constructor(
    private store$: Store,
    private actions$: Actions,
    private router: Router,
    private location: Location,
    private toastr: ToastrService,
    private user$: UserService,
    private dialog: MatDialog,
    private _ui: UiStateService,
    private cdr: ChangeDetectorRef,
    private zone: NgZone,
    private route: ActivatedRoute) {
    // this.store$.dispatch(SprintActions.fetchSprints());

    this.sprintId = this.route.snapshot.params['sprintId'];

  }
  // ngOnChanges(changes: SimpleChanges) {
  //   if (changes['selectedTeamMemberAvatars']) {
  //     console.log('changes:', this.selectedTeamMemberAvatars);
  //     // Any additional logic if needed
  //   }
  // }
  ngOnInit() {
    this.store$.select(selectAllTeamMembers)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(users => this.allMembers = users);

    console.log(this.allMembers);
    this.fetchSprintsById();


    this.store$.select(selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(comp => { console.log(comp); this.currentUser = comp?.user });
    this.fetchTenantTags();

    this.created$ = this.actions$.pipe(
      ofType(SprintActions.updateSprintSuccess)
    );
    this.hasError$ = this.actions$.pipe(
      ofType(SprintActions.updateSprintFailure)
    );

    this.projectId = this.route.snapshot.params['projectId'];

    /* this.user$.$selectedTeamMemberAvatars.pipe(takeUntil(this.unsubscribe)).subscribe((value: IAvatar[]) => {
      console.log(this.selectedTeamMemberAvatars, 'making a teeeeesssttt')
      this.selectedTeamMemberAvatars = value
      this.cdr.detectChanges(); 
    }) */
    //this.subscribeToTeamMemberAvatars();
    this.user$.$selectedExternalMemberAvatars.subscribe((value: string[]) => {
      this.selectedExternalMemberAvatars = value
    })
  }


  private subscribeToTeamMemberAvatars(): void {
    this.user$.$selectedTeamMemberAvatars
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((value: IAvatar[]) => {
        console.log(this.selectedTeamMemberAvatars, 'Updated avatars after fetching sprint data');
        this.selectedTeamMemberAvatars = value;
        this.cdr.detectChanges();
      });
  }

  validateForm() {
    let dateDiff = new DateHelper().dateDiff(this.startDate, this.dueDate);
    let startDiff = new DateHelper().dateDiff(new Date(), this.startDate);

    if (
      !this.sprintName ||
      dateDiff == 'illegal' ||
      dateDiff == 'invalid' ||
      startDiff == 'invalid'
    ) {
      this.toastr.warning('Supply all data correctly', 'Form is Incomplete');
      return false;
    }

    return true;
  }

  fetchSprintsById() {
    this.isEditing = true;
    this.store$
      .select(SprintActions.selectSprintById(this.sprintId))
      .subscribe((sprint: any) => {
        console.log('sprintData', sprint);

      if (sprint) {
        this.sprintData = sprint;
        this.startDate = sprint.StartDate
        this.dueDate = sprint.EndDate
        this.startTime = new Date(sprint.StartTime)
        this.dueTime = new Date(sprint.EndTime)
      }
      // Check if sprint has team members and set them
      if (sprint.memberIds.length > 0) {
        let sprintmembers = this.allMembers.filter((mem: TeamMemberModel) => sprint.memberIds.includes(mem.Id))
        console.log(sprintmembers);

        this.zone.run(() => {
          this.transformSelectedUserToAvatar(sprintmembers);
          //console.log(this.selectedTeamMemberAvatars, 'avatarrrrrsss!!!!');
        });
      }
      // else callApiFromSprint
    })
  }

  transformSelectedUserToAvatar(data: any) {
    if (data.length) {
      let avatar: IAvatar[] = data.map((data: any) => ({
        image: data.ProfilePictureUrl ? data.ProfilePictureUrl : '',
        id: data.Id,
        name: data?.FirstName + ' ' + data?.LastName,
      }));
      this.userLists = [...this.userLists, ...avatar];
      this.selectedTeamMemberAvatars = avatar;
      console.log(this.selectedTeamMemberAvatars, 'transformmmmmmmm');
      this.cdr.markForCheck();
    }
    this.onDateChange();
  }



  onSubmit() {
    let membersIds: string[] = this.selectedTeamMemberAvatars.map((a: IAvatar) => a.id) || [];
    // let externalMember = [...this.selectedExternalMemberAvatars] || []
    console.log(membersIds, 'i am member ids')

    let isValid = this.validateForm()

    if (isValid) {
      let sprint: Update<SprintModel> = {
        id: this.sprintId,
        changes: {
          Name: this.sprintName,
          Summary: this.sprintSummary,
          Description: this.sprintDescription,
          StartDate: new Date(this.startDate),
          EndDate: new Date(this.dueDate),
          TagIds: this.tags,
          ExternalMembersEmails: this.selectedExternalMemberAvatars,
          memberIds: membersIds,
          Duration: this.sprintDuration,
          Status: this.sprintData.Status,
          StartTime: new Date(this.startDate),
          EndTime: new Date(this.dueDate),
          //  StartTime: `${this.startDate}`,
          //  EndTime:  `${this.dueDate}`,
          UserId: this.currentUser?.Id || null,
        },
      };
      console.log(sprint);

      this.store$.dispatch(SprintActions.updateSprint({ update: sprint }));

      this.created$.pipe(takeUntil(this.unsubscribe)).subscribe({
        next: () => {
          console.log(this.sprintData);
          this.toastr.info('Sprint updated successfully', 'Sprint Updated');
          this.recentlyCreatedSprint = this.sprintData;

          //  Clear persisted Team members from form
          this.user$.updateSelectedExternalMemberAvatars([]);
          this.user$.updateSelectedTeamMemberAvatars([]);

          if (this.sprintId) {
            setTimeout(() => {
              this.createSuccessful = true;
              this._ui.toggleBackdropVisibility(true);
            }, 10);
          }
        },
      });

      this.hasError$.pipe(takeUntil(this.unsubscribe)).subscribe({
        next: ({ err }) => {
          console.log(err);
          this.toastr.error(err.error.ResponseMessage, 'Failed to Update');
        },
      });
    }
  }

  nextStep(control: string) {
    if (control === 'startLater') {
      this.closeDialog();
      if (this.recentlyCreatedSprint?.ProjectMgmt_ProjectId)
        this.router.navigate([
          '/suite/pkg/project/project-dashboard/' +
            this.recentlyCreatedSprint.ProjectMgmt_ProjectId,
        ]);
    } else if (control === 'startNow') {
      if (this.recentlyCreatedSprint?.Id)
        this.router.navigate([
          '/suite/pkg/project/sprint/' + this.recentlyCreatedSprint.Id,
        ]);
    }
  }

  closeDialog() {
    this.createSuccessful = false;
    this._ui.toggleBackdropVisibility(false);
    // this.router.navigate(['/suite/pkg/project/project-dashboard/'+this.projectId], { replaceUrl: true });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this.createSuccessful = false;
    this._ui.toggleBackdropVisibility(false);
  }

  openMembersDialog() {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.width = '30%';
    // dialogConfig.maxWidth = '100%';
    dialogConfig.backdropClass = 'back-drop';
    dialogConfig.panelClass = 'custom-popup-child';
    dialogConfig.data = { userlist: this.userLists };
    this.dialog
      .open(AddTeamMembersComponent, dialogConfig)
      .afterClosed()
      .subscribe((el: any) => {
        if (el) {
          // this.dataList = el
          this.userLists = el;
          let avatar = this.userLists.map((data: any) => ({
            image: data.photoURL,
            id: data.Id,
            name: data.name,
          }));
          this.selectedTeamMemberAvatars = avatar;
        }
      });
  }

  goBack() {
    this.location.back();
  }

  onDateChange() {
    console.log(this.startDate);
    console.log(this.dueDate);

    // if (this.startDate) {
    //   let curDate = new Date();
    //   let dateDiff = new DateHelper().dateDiff(curDate, this.startDate);
    //   console.log()

    //   if (dateDiff == 'illegal' || dateDiff == 'invalid') {
    //     this.startDate = new Date();
    //     this.toastr.warning('Start Date must be ahead of the current date and time', 'Not Allowed');
    //     return;
    //   }
    // }

    if (this.startDate && this.dueDate) {
      let dateDiff = new DateHelper().dateDiff(this.startDate, this.dueDate);
      console.log('Date Diff', dateDiff);

      if (dateDiff) {
        if (dateDiff == 'illegal' || dateDiff == 'invalid')
          this.toastr.warning(
            'End/Due Date must be ahead of Start Date',
            'Invalid Timeline'
          );
        else this.sprintDuration = dateDiff;
      }
    }
  }

  // onTimeChange(cntrlKey: string) {
  //   if (cntrlKey == 'start' && this.startTime && this.startDate) {
  //     this.startDate = new Date(this.startDate.setTime(this.startTime.getTime()))
  //   }

  //   if (cntrlKey == 'end' && this.dueTime && this.dueDate) {
  //     this.dueDate = new Date(this.dueDate.setTime(this.dueTime.getTime()))
  //   }

  //   // Run for duration computation
  //   this.onDateChange();
  // }

  fetchTenantTags() {
    this.store$
      .select(selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((comp) => {
        this.userCompany = comp;

        let tenantId: string = this.userCompany.UserId;

        if (tenantId)
          this.store$.dispatch(
            SprintActions.fetchSprintTags({ TenantId: tenantId })
          );
      });

    this.actions$
      .pipe(ofType(SprintActions.fetchSprintTagsSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((res) => {
        let tags = res.tags.map((tag: SprintTag) => ({ name: tag.Id, value: tag.TagName }))
        if (!this.sprintTagsFromApi.length) this.sprintTagsFromApi = tags
        this.sprintTagsFromApi = tags.filter((tg: any) => this.sprintTagsFromApi.find((t: any) => t.value == tg.value))
      });
  }

  saveTagToApi(tagName: string) {
    let tenantId = this.companyUser.tenant.Id;
    let userId = this.companyUser.UserId;

    if (tenantId) {
      this.store$.dispatch(
        SprintActions.createSprintTag({
          TagName: tagName,
          TenantId: tenantId,
          UserId: userId,
        })
      );

      this.actions$
        .pipe(ofType(SprintActions.createSprintTagSuccess))
        .pipe(takeUntil(this.unsubscribe))
        .subscribe((res) => { this.fetchTenantTags() });
    }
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
    this.onDateChange()
    let time = moment(this.startDate).isSameOrAfter(this.dueDate)
    if (time) {
      this.toastr.warning('End date cannot be same or before start date', 'Invalid Form');
      return
    }
  }
}
