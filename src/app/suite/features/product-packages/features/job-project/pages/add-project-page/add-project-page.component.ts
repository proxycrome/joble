import { Component } from '@angular/core';
import { Router } from '@angular/router';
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
import * as AuthActions from '@store/auth.store';
import { CompanyModel } from 'src/app/suite/features/shared/models/company/company.model';

@Component({
  selector: 'app-add-project-page',
  templateUrl: './add-project-page.component.html',
  styleUrls: ['./add-project-page.component.scss']
})
export class AddProjectPageComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
  private unsubscribe: Subject<void> = new Subject();

  private extraTime: number = 30

  projectName = '';
  startDate: Date = moment(new Date()).add(this.extraTime, 'm').toDate();
  dueDate: Date = moment(new Date()).add(1, 'd').toDate();
  projectDuration = '';
  status = '';
  amount = 0;
  projectRate = 0;
  frequency = 'Hourly';
  currencyType = '';
  isBillable = false;
  showFormInputs: boolean = false;
  billableInterval = '';
  timeline: string = ""

  requireProjectName = Validators.required;

  newProjectCreated = false;
  projects: ProjectModel[] = [];
  latestProject: any = new ProjectModel;

  created$: Observable<any>;
  hasError$: Observable<any>;
  userCompany: CompanyModel =  new CompanyModel;

  constructor(
    private store$: Store,
    private actions$: Actions,
    private router: Router,
    private toastr: ToastrService,
    private location: Location,
    private _ui: UiStateService) {

      // Compute duration
      this.onDateChange();

      setTimeout(() => {
        this._ui.toggleBackdropVisibility(true);
      }, 10);
      // this.store$.dispatch(ProjectActions.fetchProjects());

      this.created$ = this.actions$.pipe(ofType(ProjectActions.addProjectSuccess));
      this.hasError$ = this.actions$.pipe(ofType(ProjectActions.addProjectFailure));

      this.getUserCompany()
      this.timeline = '(' + this.startDate + ' ' + this.dueDate + ')'
  }

  getUserCompany() {
    this.store$.select(AuthActions.selectCurrentUserCompany)
    .pipe(takeUntil(this.unsubscribe))
    .subscribe((comp: any) => { 
       console.log(comp); 
      this.userCompany = comp;
    });
  }

  onSubmit() {
    let project: createProjectModel = {
      ProjectId: '',
      Description: '',
      Name: this.projectName,
      StartDate: this.startDate,
      EndDate: this.dueDate,
      ExpectedProjectValue: Number(this.amount),
      AmountPerSelectedFrequency: Number(this.projectRate),
      CurrencySymbol: this.currencyType,
      AmountFrequency: this.frequency,
      IsBillable: this.isBillable,
      ProjectStatus: 'Active',
      Summary: '',
      UploadFile: [],
      ExternalMembersEmails: [],
      Members: [],
      Tags: []
    }
     console.log(project);
     console.log(this.billableInterval);
     console.log(this.currencyType);

    if (project.Name && this.projectDuration) {

      if (this.isBillable && !this.amount)
        this.toastr.warning('Kindly enter amount eg. 200', 'Project Is Billable');
      else
        this.store$.dispatch(ProjectActions.addProject({project, userId: this.userCompany.UserId}));
    } else {
       console.log('Form is invalid');
      this.toastr.warning('Some required fields are empty', 'Incomplete Form');
    }

    this.created$.pipe(takeUntil(this.unsubscribe)).subscribe({
      next: ({ project }) => {
         console.log(project)
        this.newProjectCreated = true;
        this.latestProject = project;
        // this.goBack()
        // this.latestProject = this.store$.select(ProjectActions.selectLatestProject);
        this.router.navigate(['/suite/pkg/project/project-dashboard/'+ this.latestProject.Id], { replaceUrl: true });
        this.toastr.info('Project created successfully', 'Success!');
      }
    })

    this.hasError$.pipe(takeUntil(this.unsubscribe)).subscribe({
      next: ({err}) => {
         console.log(err)
        if (err)
          if ('ResponseMessage' in err.error)
            this.toastr.error(err?.error?.ResponseMessage || 'Project create failed', 'Create Project Failed');
          else 
            this.toastr.error(err?.Message || 'Project create failed', 'Create Project Failed');
      }
    })
  }

  nextStep(control: string) {
    if (control === 'projects')
      this.router.navigate(['/suite/pkg/project/all'], { replaceUrl: true });
    else if (control === 'sprint') {

      if (this.latestProject.Id)
        this.router.navigate(['/suite/pkg/project/add-sprint/'+ this.latestProject.Id], { replaceUrl: true });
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

  onSwitchStateChange(event: boolean) {
        this.isBillable = event; // Update the isBillable variable based on the switch state
        if (this.isBillable) {
            this.showFormInputs = true; // Set showFormInputs to true when the switch is toggled to true
        } else {
            this.showFormInputs = false; // Set showFormInputs to false when the switch is toggled to false
        }
    }
  onDateChange() {
    if (this.startDate) {
      let curDate = new Date();
      let dateDiff = new DateHelper().dateDiff(curDate, this.startDate);
       console.log()

      if (dateDiff == 'illegal' || dateDiff == 'invalid') {
        this.toastr.warning('Start Date must at least be today', 'Not Allowed');
        return;
      }
    }

    if (this.startDate && this.dueDate) {
      let dateDiff = new DateHelper().dateDiff(this.startDate, this.dueDate)

      if (dateDiff) {
        if (dateDiff == 'illegal' || dateDiff == 'invalid')
          this.toastr.warning('End/Due Date must be ahead of Start Date', 'Invalid Timeline');
        else
          this.projectDuration = dateDiff;
      }
    }
  }
}
