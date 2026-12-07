import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { DateRange } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { IMeeting } from 'src/app/suite/features/shared/models/project/meeting.model';
import { MatFormFieldModule } from '@angular/material/form-field';
import moment from 'moment';
import { MatInputModule } from '@angular/material/input';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { ISO_DATETIME_FORMAT } from 'src/app/suite/features/shared/constants/calendar';
import { Store } from '@ngrx/store';
import { selectCurrentUser } from '@store/auth.store';
import { ToastrService } from 'ngx-toastr';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CalendarPickerSingleComponent } from 'src/app/suite/features/shared/components/calendar/calendar-picker-single/calendar-picker-single.component';

@Component({
  selector: 'app-new-proposal',
  standalone: true,
  imports: [
    CommonModule,

    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MatProgressSpinnerModule,
    CalendarPickerSingleComponent,
  ],
  templateUrl: './new-proposal.component.html',
  styleUrls: ['./new-proposal.component.scss'],
})
export class NewProposalComponent implements OnInit {
  public proposeForm!: FormGroup<{
    date: FormControl<DateRange<Date | null | undefined>>;
    reason: FormControl<string | null>;
  }>;
  public meeting!: IMeeting;
  public processing = false;
  public currentUser?: UserModel | null;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private readonly meetingService: MeetingService,
    private readonly dialogRef: MatDialogRef<NewProposalComponent>,
    private readonly store: Store,
    private readonly toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.meeting = this.data;
    const StartDate = new Date(this.meeting.StartDate);
    const EndDate = new Date(this.meeting.EndDate);
    this.proposeForm = new FormGroup({
      date: new FormControl(
        new DateRange<Date | null | undefined>(StartDate, EndDate) as any,
        {
          nonNullable: true,
        }
      ),
      reason: new FormControl('', [Validators.required]),
    });

    this.store
      .select(selectCurrentUser)
      .subscribe((user) => (this.currentUser = user));
  }

  get fc() {
    return this.proposeForm.controls;
  }

  get selectedProposedDate() {
    const date = this.fc['date'].value;
    if (!date) return '';

    return `${moment(date.start).format('DD MMM, YYYY hh:mm A')} - ${moment(
      date.end
    ).format('DD MMM, YYYY hh:mm A')}`;
  }

  proposeNewDateTime() {
    if (this.proposeForm.invalid) return this.proposeForm.markAllAsTouched();

    const formData = this.proposeForm.value;
    if (!this.currentUser) return;
    if (!formData.date) {
      this.toastr.warning('Date is required', 'Warning');
      return;
    }

    if (!formData.date.end) {
      this.toastr.warning('Meeting end date is required', 'Warning');
      return;
    }

    if (!formData.date.start) {
      this.toastr.warning('Meeting start date is required', 'Warning');
      return;
    }

    const NewProposedStartDateAndTime = moment(formData.date.start).format(
      ISO_DATETIME_FORMAT
    );
    const NewProposedEndDateAndTime = moment(formData.date.end).format(
      ISO_DATETIME_FORMAT
    );

    this.processing = true;
    this.meetingService
      .proposeNewDateAndTimeForMeeting({
        Reason: formData.reason ?? '',
        RequesterEmail: this.currentUser?.Email,
        MeetingId: this.meeting.Id,
        NewProposedStartDateAndTime,
        NewProposedEndDateAndTime,
      })
      .subscribe({
        next: (response) => {
          this.toastr.success('Success');
          this.dialogRef.close();
        },
        error: (err) => {
          this.processing = false;
          this.toastr.error(httpErrorMessage(err));
        },
      });
  }

  setDate(date: DateRange<Date | null | undefined>) {
    this.fc.date.patchValue(date);
  }

  setSelectedDate(date: Date | null | undefined) {
    this.fc.date.patchValue(
      new DateRange(
        date,
        moment(date).add(this.meeting.MeetLength, 'minutes').toDate()
      )
    );
  }
}
