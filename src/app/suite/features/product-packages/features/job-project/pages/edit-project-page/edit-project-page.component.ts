import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { environment } from 'src/environments/environments';
// NGRX
import { Store } from '@ngrx/store';
import { createProjectModel, ProjectModel } from 'src/app/suite/features/shared/models/project/project.model';
import * as ProjectActions from '@store/project.store';
import { Actions, ofType } from '@ngrx/effects';
// RXJS
import { Observable, Subject, takeUntil } from 'rxjs';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { DateHelper } from 'src/app/suite/features/shared/helpers/data.helper';
import { FormControl, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import * as moment from 'moment';
import { Update } from '@ngrx/entity';
import { QueryParamsModel } from 'src/app/suite/features/shared/models/base/query-param.model';
import { DateRange } from '@angular/material/datepicker';
@Component({
  selector: 'app-edit-project-page',
  templateUrl: './edit-project-page.component.html',
  styleUrls: ['./edit-project-page.component.scss']
})
export class EditProjectPageComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
  private unsubscribe: Subject<void> = new Subject();

  private extraTime: number = 30

  projectName = '';
  // startDate: Date = moment(new Date()).add(this.extraTime, 'm').toDate();
  // dueDate: Date = moment(new Date()).add(this.extraTime * 2, 'm').toDate();
  startDate: string = moment(new Date()).add(this.extraTime, 'm').toISOString();
  dueDate: string = moment(new Date()).add(1, 'd').toISOString();
  projectDuration = '';
  status = '';
  amount = 0;
  projectRate = 0;
  frequency = 'Hourly';
  currencyType = '';
  isBillable = true;
  billableInterval = '';

  requireProjectName = Validators.required;

  newProjectCreated = false;
  projects: ProjectModel[] = [];
  latestProject: any = new ProjectModel;

  updated$: Observable<any>;
  hasError$: Observable<any>;

  projectId: string = '';
  projectData: ProjectModel = new ProjectModel();

  constructor(
    private store$: Store,
    private actions$: Actions,
    private router: Router,
    private route: ActivatedRoute,
    private toastr: ToastrService,
    private location: Location,
    private _ui: UiStateService) {

    // Compute duration
    this.onDateChange();

    this.projectId = this.route.snapshot.params['projectId'];
    this.fetchProjectsById();

    // setTimeout(() => {
    //   this._ui.toggleBackdropVisibility(true);
    // }, 10);
    // this.store$.dispatch(ProjectActions.fetchProjects());

    this.updated$ = this.actions$.pipe(ofType(ProjectActions.updateProjectSuccess));
    this.hasError$ = this.actions$.pipe(ofType(ProjectActions.updateProjectFailure));
  }

  fetchProjectsById() {
    this.store$.select(ProjectActions.selectProjectById(this.projectId)).subscribe((project: any) => {
      console.log("sprintData", project);

      if (project) {
        this.projectData = project;
        this.startDate = project.StartDate
        this.dueDate = project.EndDate
        this.isBillable = project.IsBillable
        this.amount = project.ExpectedProjectValue
        this.projectRate = project.AmountPerSelectedFrequency
        this.onDateChange()
      }

      // else callApiFromSprint
    })
  }

  onSubmit() {
    let project: Update<ProjectModel> = {
      id: this.projectId,
      changes: {
        Name: this.projectName,
        StartDate: new Date(this.startDate) || moment(new Date()).add(this.extraTime, 'm').toDate(),
        EndDate: new Date(this.dueDate) || moment(new Date()).add(this.extraTime, 'm').toDate(),
        ExpectedProjectValue: Number(this.amount),
        AmountPerSelectedFrequency: Number(this.projectRate),
        CurrencySymbol: this.currencyType,
        AmountFrequency: this.frequency,
        IsBillable: this.isBillable,
        ProjectStatus: 'Active',
      }
    }
    console.log(project);

    if (project.changes.Name && this.projectDuration) {
      let query: QueryParamsModel = {
        pageNumber: 1,
        pageSize: 10,
        sortField: ''
      }
      if (this.isBillable && !this.amount)
        this.toastr.warning('Kindly enter amount eg. 200', 'Project Is Billable');
      else
        this.store$.dispatch(ProjectActions.updateProject({ update: project, projectId: this.projectId }));
      this.store$.dispatch(ProjectActions.fetchProjects({ page: query }));
    } else {
       console.log('Form is invalid');
      this.toastr.warning('Some required fields are empty', 'Incomplete Form');
    }

    this.updated$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.toastr.info('Project updated successfully', 'Success!');
      this.location.back();
    })

    this.hasError$.pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (p) => {
         console.log(p)
        this.toastr.error('Project update failed', 'Failed!');
      }
    })
  }

  nextStep(control: string) {
    if (control === 'projects')
      this.router.navigate(['/suite/pkg/project/all'], { replaceUrl: true });
    else if (control === 'sprint') {

      if (this.latestProject.Id)
        this.router.navigate(['/suite/pkg/project/add-sprint/' + this.latestProject.Id], { replaceUrl: true });
    }
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this._ui.toggleBackdropVisibility(false);
  }

  closeDialog() {
    this.router.navigate(['/suite/pkg/project/add-project'], { replaceUrl: true });
  }

  goBack() {
    this.location.back();
  }

  onDateChange() {
     console.log(this.startDate)
     console.log(this.dueDate)

    if (this.startDate) {
      let curDate = new Date();
      // let dateDiff = new DateHelper().dateDiff(curDate, moment(this.startDate).add(this.extraTime, 'm').toDate());
      console.log()

      // if (dateDiff == 'illegal' || dateDiff == 'invalid') {
      //   this.startDate = new Date();
      //   this.toastr.warning('Start Date must at least be today', 'Not Allowed');
      //   return;
      // }
    }

    if (this.startDate && this.dueDate) {
      let dateDiff = new DateHelper().dateDiff(this.startDate, this.dueDate)
       console.log('Date Diff', dateDiff)

      if (dateDiff) {
        if (dateDiff == 'illegal' || dateDiff == 'invalid')
          this.toastr.warning('End/Due Date must be ahead of Start Date', 'Invalid Timeline');
        else
          this.projectDuration = dateDiff;
      }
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
