import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Validators } from '@angular/forms';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import * as moment from 'moment';
import { DateHelper } from '../../helpers/data.helper';
import { ToastrService } from 'ngx-toastr';
import { createProjectModel } from '../../models/project/project.model';
import { Store } from '@ngrx/store';
import { userProfileModel } from '../../models/user/profile.model';
import * as authActions from '@store/auth.store';
import * as aiActions from '@store/ai-avatar.store';
import { Observable, Subject, takeUntil } from 'rxjs';
import * as ProjectActions from '@store/project.store';
import { Actions, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { DateRange } from '@angular/material/datepicker';

@Component({
  selector: 'app-create-project',
  templateUrl: './create-project.component.html',
  styleUrls: ['./create-project.component.scss']
})
export class CreateProjectComponent implements OnInit {
  @Output() skipClicked = new EventEmitter<void>();

  private extraTime: number = 30

  projectName = '';
  clientName = '';
  // startDate: Date = moment(new Date()).add(this.extraTime, 'm').toDate();
  // dueDate: Date = moment(new Date()).add(1, 'd').toDate();
  startDate: string = moment(new Date()).add(this.extraTime, 'm').toISOString();
  dueDate: string = moment(new Date()).add(1, 'd').toISOString();
  projectDuration = '';
  status = '';
  amount = 0;
  projectRate = 0;
  frequency = '';
  currencyType = '';
  isBillable = false;
  billableInterval = '';
  timeline: string = "";

  Clients: any = []
  requireProjectName = Validators.required;

  requireClientName = Validators.required;

  currentUser: userProfileModel = new userProfileModel();

  private unsubscribe: Subject<void> = new Subject();

  created$: Observable<any>;
  hasError$: Observable<any>;
  avatarCharacter: any;


  constructor(
    private dialog: MatDialog,
    private toastr: ToastrService,
    private store$: Store,
    private actions$: Actions,
    private router: Router
  ) {

    this.store$.select(aiActions.selectAvatar)
      .pipe(takeUntil(this.unsubscribe)).subscribe((avatar: any) => {
        this.avatarCharacter = avatar
      })

    this.created$ = this.actions$.pipe(ofType(ProjectActions.addProjectSuccess));
    this.hasError$ = this.actions$.pipe(ofType(ProjectActions.addProjectFailure));
  }

  onImageError(event: any) {
    event.target.src = 'assets/icons/ai_onboarding.png'; // Fallback image
  }
  
  ngOnInit() {
    this.getUserDetails();
  }

  skip(): void {
    this.dialog.closeAll()
  }

  createProject() {
    // this.startDate = moment(this.startDate).toDate();
    // this.dueDate = moment(this.dueDate).toDate();
    let time = moment(this.startDate).isSameOrAfter(this.dueDate)
    if(time){
      this.toastr.warning('End date cannot be same or before start date', 'Invalid Form');
      return
    }

    this.Clients.push(this.clientName)
    let project: createProjectModel = {
      Name: this.projectName,
      StartDate: new Date(this.startDate),
      EndDate: new Date(this.dueDate),
      ExpectedProjectValue: Number(this.amount),
      AmountPerSelectedFrequency: Number(this.projectRate),
      CurrencySymbol: this.currencyType,
      AmountFrequency: this.frequency,
      IsBillable: this.isBillable,
      Clients: this.Clients
    }

    if (project.Name) {

      if (this.isBillable && !this.amount)
        this.toastr.warning('Kindly enter amount eg. 200', 'Project Is Billable');
      else
        this.store$.dispatch(ProjectActions.addProject({ project, userId: this.currentUser.UserId }));
    } else {
      this.toastr.warning('Some required fields are empty', 'Incomplete Form');
    }

    this.created$.pipe(takeUntil(this.unsubscribe)).subscribe({
      next: ({ project }) => {
        this.toastr.info('Project created successfully', 'Success!');
        this.Clients = [];
        this.skip();
        //this.router.navigate(['/suite/pkg/project/all'], { replaceUrl: true });
      }
    })

    this.hasError$.pipe(takeUntil(this.unsubscribe)).subscribe({
      next: ({ err }) => {
        if (err)
          this.Clients = [];
        if ('ResponseMessage' in err.error)
          this.toastr.error(err?.error?.ResponseMessage || 'Project create failed', 'Create Project Failed');
        else
          this.toastr.error(err?.Message || 'Project create failed', 'Create Project Failed');
      }
    })
  }

  onDateChange() {
    if (this.startDate) {
      let curDate = new Date();
      let dateDiff = new DateHelper().dateDiff(curDate, this.startDate);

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

  getUserDetails() {
    this.store$.select(authActions.selectCurrentUserProfile)
      .pipe(takeUntil(this.unsubscribe)).subscribe(user => {
        user ? this.currentUser = user : null
      })
    console.log(this.currentUser, 'i am current user details!!!!!')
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
    if(time){
      this.toastr.warning('End date cannot be same or before start date', 'Invalid Form');
      return
    }
  }
}
