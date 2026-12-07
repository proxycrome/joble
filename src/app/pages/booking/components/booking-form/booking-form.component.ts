import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import {
  BookedExternalMeeting,
  bookExternalMeeting,
  BookingInformationStatus,
  IExternalMeeting,
  ITimezone,
  RescheduleBookedExternalMeeting,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import moment from 'moment';
import { MatChipEditedEvent, MatChipInputEvent } from '@angular/material/chips';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { COMMA, ENTER, SPACE } from '@angular/cdk/keycodes';
import { ToastrService } from 'ngx-toastr';
import { ISO_DATETIME_FORMAT } from 'src/app/suite/features/shared/constants/calendar';
import { finalize } from 'rxjs';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/g;

@Component({
  selector: 'app-booking-form',
  templateUrl: './booking-form.component.html',
  styleUrls: ['./booking-form.component.scss'],
})
export class BookingFormComponent implements OnInit, OnChanges {
  @Input() meeting?: IExternalMeeting;
  @Input() bookedMeeting?: BookedExternalMeeting;
  @Input() selectedTime: string = '';
  @Input() selectedTimezone!: ITimezone;
  @Input() selectedDate: Date = new Date();
  @Input() location: string = 'Joble Video Conference';
  @Input() bookingForm!: FormGroup<{
    name: FormControl;
    email: FormControl;
    location: FormControl;
    information: FormControl;
    custom: FormGroup<{ questions: FormArray<FormGroup> }>;
  }>;
  @Input() guests: string[] = [];
  @Input({ required: true }) infoStatus!: BookingInformationStatus;
  @Output() completed = new EventEmitter<BookedExternalMeeting>();

  public readonly separatorKeysCodes = [ENTER, COMMA, SPACE] as const;
  public errorEmail = '';
  public maxGuestEmails = 0;
  public endTime = '';
  public processing = false;
  public actionText = 'Schedule Meeting';

  constructor(
    private readonly fb: FormBuilder,
    private readonly meetingService: MeetingService,
    private readonly toast: ToastrService
  ) {}

  ngOnInit(): void {
    switch (this.infoStatus) {
      case BookingInformationStatus.Rescheduled:
        this.actionText = 'Update Meeting';
        break;
      default:
        this.actionText = 'Schedule Meeting';
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['meeting'] && changes['meeting'].currentValue) {
      this.setEndTime();
      this.maxGuestEmails = this.meeting?.MaxInvitePerMeeting || 0;
    }
  }

  setEndTime() {
    const [hours, minutes] = this.selectedTime.split(':').map((d) => Number(d));
    const date = moment();
    date.set('hours', hours).set('minutes', minutes);
    date.add(this.meeting?.MeetingDuration, 'minutes');
    this.endTime = date.format('hh:mm A');
  }

  add(event: MatChipInputEvent) {
    const value = (event?.value || '').trim();

    if (value.match(EMAIL_PATTERN)) {
      if (!this.guests.some((item: any) => item === value)) {
        if (this.guests.length < this.maxGuestEmails || !this.maxGuestEmails) {
          this.guests.push(value);
        }
      } else {
        this.errorEmail = 'Email Already exist 143';
      }
    } else {
      this.errorEmail = 'Not a valid Email';
    }

    setTimeout(() => {
      this.errorEmail = '';
    }, 2000);
    event?.chipInput!.clear();
  }

  remove(email: any) {
    const index = this.guests.indexOf(email);
    if (index >= 0) {
      this.guests.splice(index, 1);
    }
  }

  edit(email: any, event: MatChipEditedEvent) {
    const value = event.value.trim();
    // Remove fruit if it no longer has a name
    if (!value) {
      this.remove(email);
      return;
    }

    // Edit existing fruit
    const index = this.guests.indexOf(email);
    if (index >= 0) {
      this.guests[index] = value;
    }
  }

  get isMaxGuestEmail() {
    return (
      this.guests.length === this.maxGuestEmails && this.maxGuestEmails !== 0
    );
  }

  submit() {
    if (this.processing) return;
    if (!this.meeting) return;
    if (this.bookingForm.invalid) {
      this.toast.error('Invalid form details..', 'Error');
      return;
    }

    let payload = this.buildRequest();
    switch (this.infoStatus) {
      case BookingInformationStatus.Rescheduled:
        this.rescheduleMeeting(payload);
        break;
      default:
        this.bookMeeting(payload);
    }
  }

  bookMeeting(payload: bookExternalMeeting) {
    this.processing = true;
    this.meetingService
      .bookExternalMeeting(payload)
      .pipe(
        finalize(() => {
          this.processing = false;
        })
      )
      .subscribe({
        next: (response) => {
          if (response['ResponseCode'] == '200') {
            this.toast.success(response.ResponseMessage, 'Success');
            this.completed.emit(response.Data);
          } else {
            this.toast.error(response['ResponseMessage'], 'Error');
          }
        },
        error: (err) => {
          this.toast.error(httpErrorMessage(err), 'Error');
        },
      });
  }

  rescheduleMeeting(payload: RescheduleBookedExternalMeeting) {
    if (!this.meeting) return;
    if (!this.bookedMeeting) return;

    this.processing = true;
    this.meetingService
      .rescheduleExternalBookedMeeting(this.bookedMeeting.Id, payload)
      .pipe(
        finalize(() => {
          this.processing = false;
        })
      )
      .subscribe({
        next: (res) => {
          if (res['ResponseCode'] == '200') {
            this.completed.emit(this.bookedMeeting);
            this.toast.success(res.ResponseMessage, 'Success');
          } else {
            this.toast.error(res.ResponseMessage, 'Error');
          }
        },
        error: (err) => {
          this.toast.error(httpErrorMessage(err), 'Error');
        },
      });
  }

  buildRequest() {
    if (!this.meeting) {
      throw new Error('Meeting not found');
    }
    let guests: any = [];

    if (this.meeting.ExternalMeetingQuestion?.AddGuests) {
      guests = this.guests;
    }

    const [hours, minutes] = this.selectedTime.split(':').map((d) => Number(d));
    const date = moment(this.selectedDate)
      .set('hours', hours)
      .set('minutes', minutes);

    let CustomQuestionAnwsersDto: any = [];
    CustomQuestionAnwsersDto = this.bookingForm.value?.custom?.questions || [];
    const formData = this.bookingForm.value;

    return {
      DurationInMinutes: this.meeting.MeetingDuration,
      TimeZone: this.selectedTimezone.name,
      SelectedDateAndTime: date.format(ISO_DATETIME_FORMAT),
      FullName: formData.name,
      Email: formData.email,
      Location: formData.location ?? this.meeting.Location,
      GuestEmails: guests,
      AdditionalInfo: formData.information,
      ExternalMeetingId: this.meeting.Id!,
      ReasonForCancelling: '',
      ReasonForReSchedulling: '',
      CustomQuestionAnwsersDto,
    };
  }
}
