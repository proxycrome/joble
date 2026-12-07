import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { environment } from 'src/environments/environments';
// NGRX
import { Store } from '@ngrx/store';
import { createSprintModel, SprintModel } from 'src/app/suite/features/shared/models/project/sprint.model';
import * as SprintActions from '@store/sprint.store';
import * as ProjectActions from '@store/project.store';
import { Actions, ofType } from '@ngrx/effects';
// RXJS
import { Observable, Subject, takeUntil } from 'rxjs';

import { ToastrService } from 'ngx-toastr';
import { DateHelper } from 'src/app/suite/features/shared/helpers/data.helper';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { SprintTag } from 'src/app/suite/features/shared/models/project/tag.model';
import { selectCurrentUser, selectCurrentUserCompany } from '@store/auth.store/auth.selectors';
import { CompanyModel } from 'src/app/suite/features/shared/models/company/company.model';
import { UserService } from 'src/app/suite/features/shared/services/user.service';
import { IAvatar } from 'src/app/suite/features/shared/components/stacked-avatars/stacked-avatars.component';
import * as moment from 'moment';
import { MatChipEditedEvent, MatChipInputEvent } from '@angular/material/chips';
import { ENTER, COMMA, SPACE } from '@angular/cdk/keycodes';

@Component({
  selector: 'app-add-sprint-page',
  templateUrl: './add-sprint-page.component.html',
  styleUrls: ['./add-sprint-page.component.scss']
})
export class AddSprintPageComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
  private unsubscribe: Subject<void> = new Subject();

  private extraTime: number = 30
  readonly separatorKeysCodes = [ENTER, COMMA, SPACE] as const;

  sprintName = '';
  sprintSummary = '';
  sprintDescription = '';
  startDate: Date = moment(new Date()).add(this.extraTime, 'm').toDate();
  dueDate: Date = moment(new Date()).add(this.extraTime * 2, 'm').toDate();
  startTime: Date = moment(new Date()).add(this.extraTime, 'm').toDate();
  dueTime: Date = moment(new Date()).add(this.extraTime * 2, 'm').toDate();
  sprintDuration = '';
  tags = [];
  status = '';
  priority = '';

  sprints: SprintModel[] = [];
  sprintTagsFromApi: any[] = []

  created$: Observable<any>;
  hasError$: Observable<any>;

  projectId: string = '';
  createSuccessful = false;
  recentlyCreatedSprint: SprintModel = new SprintModel;

  currentUser: any = {};
  userCompany: CompanyModel | any = new CompanyModel;

  selectedTeamMemberAvatars: IAvatar[] = [];
  selectedExternalMemberAvatars: string[] = [];
  selectedTeamsAvatar: IAvatar[] = [];
  maxDate: any;
  minDate: any;
  project: any;
  companyUser: any;

  constructor(
    private store$: Store,
    private actions$: Actions,
    private router: Router,
    private location: Location,
    private toastr: ToastrService,
    private user$: UserService,
    private _ui: UiStateService,
    private route: ActivatedRoute) {
    // this.store$.dispatch(SprintActions.fetchSprints());

    this.store$.select(selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(comp => { console.log(comp); this.currentUser = comp?.user, this.companyUser = comp });


    // let user = localStorage.getItem('currentUser');
    // if (user) {
    //   this.currentUser = JSON.parse(user).entities[JSON.parse(user).ids[0]];
    // }
    this.fetchTenantTags();

    this.created$ = this.actions$.pipe(ofType(SprintActions.addSprintSuccess));
    this.hasError$ = this.actions$.pipe(ofType(SprintActions.addSprintFailure));

    this.projectId = this.route.snapshot.params['projectId'];
    if (this.projectId) this.fetchProjectById()
    this.user$.updateSelectedExternalMemberAvatars([])
    this.user$.updateSelectedTeamMemberAvatars([])
    this.user$.updateSelectedTeamAvatars([])

    this.user$.$selectedTeamMemberAvatars.subscribe((value: IAvatar[]) => {
      this.selectedTeamMemberAvatars = value
    })

    this.user$.$selectedTeamAvatars.subscribe((value: IAvatar[]) => {
      this.selectedTeamsAvatar = value
    })
    this.user$.$selectedExternalMemberAvatars.subscribe((value: string[]) => this.selectedExternalMemberAvatars = value)
    this.onDateChange()
  }

  validateForm() {
    let dateDiff = new DateHelper().dateDiff(this.startDate, this.dueDate);
    let startDiff = new DateHelper().dateDiff(new Date(), this.startDate);

    if (!this.sprintName ||
      (dateDiff == 'illegal' || dateDiff == 'invalid') ||
      (startDiff == 'illegal' || startDiff == 'invalid')) {
      this.toastr.warning('Supply all data correctly', 'Form is Incomplete');
      return false;
    }

    return true;
  }

  onSubmit() {
    let membersIds = this.selectedTeamMemberAvatars.map((a: IAvatar) => a.id) || [];

    let isValid = this.validateForm()

    if (isValid) {
      let sprint: createSprintModel = {
        Name: this.sprintName,
        Summary: this.sprintSummary,
        Description: this.sprintDescription,
        StartDate: this.startDate,
        EndDate: this.dueDate,
        TagIds: this.tags,
        Duration: "",
        ExternalMembersEmails: this.selectedExternalMemberAvatars,
        memberIds: membersIds,
        Status: 'Active',
        StartTime: this.startDate,
        EndTime: this.dueDate,
        //  StartTime: `${this.startDate}`,
        //  EndTime:  `${this.dueDate}`,
        UserId: this.currentUser?.Id || null
      }
      console.log(sprint);

      this.store$.dispatch(SprintActions.addSprint({ sprint, projectId: this.projectId }));

      this.created$.pipe(takeUntil(this.unsubscribe)).subscribe({
        next: ({ sprint }) => {
          console.log(sprint);
          this.toastr.info('Sprint was created successfully', 'Sprint Created');
          this.recentlyCreatedSprint = sprint;

          //  Clear persisted Team members from form
          this.user$.updateSelectedExternalMemberAvatars([]);
          this.user$.updateSelectedTeamMemberAvatars([]);

          if (this.projectId) {
            setTimeout(() => {
              this.createSuccessful = true;
              this._ui.toggleBackdropVisibility(true);
            }, 10);
          }
        }
      })

      this.hasError$.pipe(takeUntil(this.unsubscribe)).subscribe({
        next: (p) => {
          console.log(p)
          if (p.err?.error['ResponseCode'] == 400) {
            this.toastr.warning(p.err?.error['ResponseMessage'], 'Failed to Create');
          } else {
            this.toastr.error('An issue occurred, try again', 'Failed to Create');
          }
        }
      })
    }
  }

  nextStep(control: string) {
    if (control === 'startLater') {
      this.closeDialog();
      if (this.recentlyCreatedSprint?.ProjectMgmt_ProjectId)
        this.router.navigate(['/suite/pkg/project/project-dashboard/' + this.recentlyCreatedSprint.ProjectMgmt_ProjectId]);
    }

    else if (control === 'startNow') {
      if (this.recentlyCreatedSprint?.Id)
        this.router.navigate(['/suite/pkg/project/sprint/' + this.recentlyCreatedSprint.Id]);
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
    if (this.projectId)
      this.router.navigate([`/suite/pkg/project/add-sprint/${this.projectId}/add-members`]);
  }

  openTeamsDialog() {
    if (this.projectId)
      this.router.navigate([`/suite/pkg/project/add-sprint/${this.projectId}/add-teams`]);
  }

  fetchProjectById() {
    this.store$.select(ProjectActions.selectProjectById(this.projectId)).subscribe((project: any) => {
      this.project = project
      this.maxDate = project.EndDate
      this.minDate = project.StartDate
      // else callApiFromSprint
    });
  }


  goBack() {
    this.location.back();
  }

  onDateChange() {
    let startDate = `${moment(this.startDate + ' Z').toISOString()?.split('T')[0]
      }T${moment(this.startTime + 'Z').toISOString()?.split('T')[1]}`;

    let dueDate = `${moment(this.dueDate + ' Z').toISOString()?.split('T')[0]}T${moment(this.dueTime + 'Z').toISOString()?.split('T')[1]
      }`;

    console.log(this.startDate)
    console.log(this.dueDate)


    if (this.startDate) {
      let curDate = new Date();
      let dateDiff = new DateHelper().dateDiff(curDate, startDate);

      if (dateDiff == 'illegal' || dateDiff == 'invalid') {
        this.startDate = new Date();
        this.toastr.warning('Start Date must be ahead of the current date and time', 'Not Allowed');
        return;
      }
    }

    if (this.startDate && this.dueDate) {
      let dateDiff = new DateHelper().dateDiff(startDate, dueDate)
      console.log('Date Diff', dateDiff)

      if (dateDiff) {
        if (dateDiff == 'illegal' || dateDiff == 'invalid')
          this.toastr.warning('End/Due Date must be ahead of Start Date', 'Invalid Timeline');
        else
          this.sprintDuration = dateDiff;
      }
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
      .subscribe(comp => {
        console.log(comp);
        this.userCompany = comp;

        let tenantId: string = this.userCompany.UserId;

        if (tenantId)
          this.store$.dispatch(SprintActions.fetchSprintTags({ TenantId: tenantId }));
      });

    this.actions$.pipe(ofType(SprintActions.fetchSprintTagsSuccess))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((res) => {
        let tags = res.tags.map((tag: SprintTag) => ({ name: tag.Id, value: tag.TagName }))
        if(!this.sprintTagsFromApi.length) this.sprintTagsFromApi = tags
        this.sprintTagsFromApi = tags.filter((tg: any) => this.sprintTagsFromApi.find((t: any) => t.value == tg.value))
      });
  }

  saveTagToApi(tagName: string) {
    let tenantId = this.companyUser?.tenant.Id;
    let userId = this.companyUser?.UserId;

    if (tenantId) {
      this.store$.dispatch(SprintActions.createSprintTag({ TagName: tagName, TenantId: tenantId, UserId: userId }));

      this.actions$.pipe(ofType(SprintActions.createSprintTagSuccess))
        .pipe(takeUntil(this.unsubscribe))
        .subscribe((res) => { this.fetchTenantTags() });
    }
  }

  removeAvatar(id: string) {
    let avatars = this.selectedTeamMemberAvatars.filter(av => av.id != id)
    this.user$.updateSelectedTeamMemberAvatars(avatars);
  }

  removeTeamAvatar(id: string) {
    let avatars = this.selectedTeamsAvatar.filter(av => av.id != id)
    this.user$.updateSelectedTeamAvatars(avatars);
  }

  removeExternalEmails(email: string) {
    console.log(email);

    let emails = this.selectedExternalMemberAvatars.filter(e => e != email)
    this.user$.updateSelectedExternalMemberAvatars(emails);
  }

  add(event: MatChipInputEvent) {
    const value = (event.value || '').trim();
    // Add our fruit
    if (value) {
      // this.phones.push(event.value);
      this.saveTagToApi(event.value)
      this.sprintTagsFromApi.push({ value: event.value })
    }
    // Clear the input value
    event.chipInput!.clear();
  }

  remove(fruit: any,) {
    const index = this.sprintTagsFromApi.indexOf(fruit);
    if (index >= 0) {
      this.sprintTagsFromApi.splice(index, 1);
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
    const index = this.sprintTagsFromApi.indexOf(fruit);
    if (index >= 0) {
      this.sprintTagsFromApi[index].name = value;
    }
  }
}
