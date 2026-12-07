import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  Output,
  type OnInit,
} from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { DateRange } from '@angular/material/datepicker';
import { ActivatedRoute } from '@angular/router';
import moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { normalizeTime } from 'src/app/suite/features/shared/components/calendar/utils';
import { IMeeting } from 'src/app/suite/features/shared/models/project/meeting.model';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';

@Component({
  selector: 'app-propose-time',
  templateUrl: './propose-time.component.html',
  styleUrls: ['./propose-time.component.scss'],
})
export class ProposeTimeComponent implements OnInit {
  @Input() date = new Date();
  @Input() meetingName: string = '';
  @Input() meeting!: IMeeting;
  @Output() send = new EventEmitter<any>();

  acceptedUserEmail = '';
  processing: boolean = false;
  isPublished = false;

  proposeForm: FormGroup<{
    date: FormControl<DateRange<Date>>;
    email: FormControl<string>;
    reason: FormControl<string>;
  }>;

  constructor(
    private activatedRoute: ActivatedRoute,
    private meetingService: MeetingService,
    private toastr: ToastrService
  ) {
    this.acceptedUserEmail =
      this.activatedRoute.snapshot.queryParams['AcceptedUserEmail'] ?? '';

    this.proposeForm = new FormGroup<any>({
      date: new FormControl(
        new DateRange<Date>(
          normalizeTime(new Date()),
          normalizeTime(moment().add(30, 'minutes').toDate())
        )
      ),
      email: new FormControl(this.acceptedUserEmail, [
        Validators.required,
        Validators.email,
      ]),
      reason: new FormControl(''),
    });
  }

  get fc() {
    return this.proposeForm.controls;
  }

  get selectedProposedDate() {
    const date = this.fc['date'].value;
    return `${moment(date.start).format('DD MMM, YYYY hh:mm A')} - ${moment(
      date.end
    ).format('DD MMM, YYYY hh:mm A')}`;
  }

  get proposedDate() {
    return this.fc['date'].value;
  }

  setProposedDate(date: DateRange<any>) {
    this.fc['date'].patchValue(date);
  }

  ngOnInit(): void {}

  changeTime() {
    if (this.proposeForm.invalid) {
      this.proposeForm.markAllAsTouched();
      this.toastr.warning('Fill in required fields');
      return;
    }
    const formData = this.proposeForm.value;
    const ISO_FORMAT = 'YYYY-MM-DDTHH:mm:ss';
    this.processing = true;
    this.send.emit({
      NewProposedStartDateAndTime: moment(formData.date?.start).format(
        ISO_FORMAT
      ),
      NewProposedEndDateAndTime: moment(formData.date?.end).format(ISO_FORMAT),
      MeetingId: this.meeting.Id,
      RequesterEmail: formData.email,
      Reason: formData.reason,
    });
  }
}
