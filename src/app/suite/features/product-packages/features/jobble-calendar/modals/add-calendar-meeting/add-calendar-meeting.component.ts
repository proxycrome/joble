import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material/dialog';
import { environment } from 'src/environments/environments';
import { AddTeamMembersComponent } from '../../../pp-components/add-team-members/add-team-members.component';
import * as moment from 'moment';
import { getRandomColor } from 'src/app/suite/features/shared/helpers/functions.helpers';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Store } from '@ngrx/store';
import { selectCurrentUserCompany } from '@store/auth.store';
import { Observable, Subject, finalize, map, startWith, switchMap, takeUntil } from 'rxjs';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
// import { SuccessfulMeetingCreationComponent } from '../modal/successful-meeting-creation/successful-meeting-creation.component';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from 'src/app/suite/features/shared/services/auth.service';

@Component({
  selector: 'app-add-calendar-meeting',
  templateUrl: './add-calendar-meeting.component.html',
  styleUrls: ['./add-calendar-meeting.component.scss'],
})
export class AddCalendarMeetingComponent {
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  private unsubscribe$: Subject<void> = new Subject();

  attendees: any = []
  endDate: any;
  colorArrays: any = [];
  meetingForm!: FormGroup
  isEdit: boolean = false
  processing: boolean = false;
  userId!: string;

  countryList: any = [];
  countryListFilter: any = [];

  constructor(
    private dialogref: MatDialogRef<AddCalendarMeetingComponent>, private toastr: ToastrService,
    private store: Store, private meetingService: MeetingService, private router: Router,
    private authService: AuthService,
    @Inject(MAT_DIALOG_DATA) public date: any, private dialog: MatDialog, private fb: FormBuilder,
  ) {
    this.authService.getCountryList().subscribe({
      next: res => {
        this.countryList = res
        this.countryListFilter = res
      }
    })
  }

  ngOnInit(): void {
    this.store.select(selectCurrentUserCompany).pipe(takeUntil(this.unsubscribe$))
    .subscribe((el)=>this.userId =el ? el.UserId  : '')

    let dateend = moment(this.date.date).add(30, 'minute').toDate()
    this.endDate = new Date(dateend)

    this.meetingForm = this.fb.group({
      name: ['', Validators.required],
      location: ['Online', Validators.required],
      note: ['',]
    })

    let loc = this.meetingForm.get('location')
    if (loc) {
      this.filteredOptions = loc.valueChanges.pipe(
        startWith(''),
        map(value => this._filter(value || '')),
      );
    }
  }

  filteredOptions!: Observable<any[]>;

  private _filter(value: string): string[] {
    console.log(value);
    const filterValue = value.toLowerCase();
    return this.countryList.filter((option: any) => option.Name.toLowerCase().includes(filterValue));
  }


  getInitials(text: any){
    return `${text.FirstName.slice(0, 1)}${text.LastName.slice(0,1)}`
  }

  get meetingDuration() {
    const startTime = this.date.date;
    const endTime = this.endDate;

    if (startTime && endTime) {
      const diff = moment(endTime).diff(moment(startTime));

      // if difference is less than 2 second -> 2000ms
      if (diff < 2000) return null;
      return diff;
    }
    return null;
  }

  openTeam() {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.width = '30%';
    // dialogConfig.maxWidth = '100%';
    dialogConfig.backdropClass = 'back-drop'
    dialogConfig.panelClass = 'custom-popup-child'
    dialogConfig.data = {userlist: this.attendees}

    this.dialog.open(AddTeamMembersComponent, dialogConfig)
      .afterClosed().subscribe((el: any) => {
        if (el) {
          this.attendees = el
          this.colorArrays = getRandomColor(this.attendees.length)
        }
      })
  }

  setDate(eve: any){
    console.log(eve);
    
  }

  submitForm() {
    if (!this.meetingDuration) {
      this.toastr.info(
        'Kindly ensure that the meeting End Date is after the Start Date'
      );
      return;
    }

    const meetingStartDate = `${
      moment(this.date.date + 'Z').toISOString()?.split('T')[0]
    }T${moment(this.date.date + 'Z').toISOString()?.split('T')[1]}`;

    const meetingEndDate = `${moment(this.endDate + 'Z').toISOString()?.split('T')[0]}T${
      moment(this.endDate + 'Z').toISOString()?.split('T')[1]
    }`;

    let payload = {
      Name: this.meetingForm.get('name')?.value,
      StartDate: meetingStartDate,
      EndTime: meetingEndDate,
      MeetingId: '',
      EndDate: meetingEndDate,
      Location: this.meetingForm.get('location')?.value,
      MeetLength: 0,
      MeetingDuration: this.meetingDuration?.toString(),
      MakeSchdulePrivate: true,
      NotifyMeVia: 'Both',
      ScheduleType: 'Meeting',
      Frequency: 'OneOff',
      InvitedUsers: this.attendees.map((e: any) => e.Id),
      NotifyMeInMinutes: 10,
      UserId: this.userId,
      CustomFrequency: undefined as any,
      ExternalTeamMemberEmails: this.attendees.map((e: any) => e.Email),
    };

    this.processing = true;

    this.meetingService.addMeeting(payload).pipe(
        finalize(() => (this.processing = false))
      )
      .subscribe({
        next: () => {
          this.toastr.success('Meeting Successfully created', 'Success')
          this.dialogref.close('success')
        },
        error: (err: HttpErrorResponse) => {
          const errorMessage =
            err?.error?.ResponseMessage ||
            'An error occurred. Kindly try again later';
          this.toastr.error(errorMessage, 'Oops!');
        },
      });
    }

  getRandColors(length: number){
    return getRandomColor(length)
  }

  close(){
    this.dialogref.close()
  }
}
