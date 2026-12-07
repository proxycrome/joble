import {
  Component,
  ElementRef,
  Inject,
  LOCALE_ID,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDatepicker } from '@angular/material/datepicker';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subject, finalize, takeUntil } from 'rxjs';
import { TIME_ZONES } from 'src/app/suite/features/shared/constants/timezones.constant';
import { RescheduleBookedExternalMeeting } from 'src/app/suite/features/shared/models/project/meeting.model';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';

@Component({
  selector: 'app-reschedule',
  templateUrl: './reschedule.component.html',
  styleUrls: ['./reschedule.component.scss'],
  encapsulation: ViewEncapsulation.Emulated,
})
export class RescheduleComponent {
  private unsubscribe$: Subject<void> = new Subject();
  @ViewChild('keepOpen') _input!: ElementRef;

  pageLoading: boolean = true;
  bookingId: any;
  time: any;
  timeZoneList = TIME_ZONES;
  timeZoneListFilter = TIME_ZONES;
  timezone: any;
  currentBooking: any;
  bookUser: any;
  date: any;
  questionnaire: boolean = false;
  step: number = 1;
  userEmail: any;
  booking: any;
  questionForm!: FormGroup;
  saveLoading: boolean = false;
  timePeriod: any = [];
  message: string = '';

  constructor(
    private meeting$: MeetingService,
    private activatedRoute: ActivatedRoute,
    private fb: FormBuilder,
    private toastr$: ToastrService,
    @Inject(LOCALE_ID) public localeValue: string
  ) {
    this.activatedRoute.params.subscribe((el: any) => {
      (this.bookingId = el.id), (this.userEmail = el.email);
    });
  }

  ngOnInit(): void {
    this.getBooking();
    this.getBooked();
    let zone = this.timeZoneList.find((el: any) => el.id == 'WAT');
    this.timezone = zone;
    this.questionForm = this.fb.group({
      reason: [''],
      information: [''],
    });
  }

  getBooking() {
    this.meeting$
      .getExternalMeetingbyId(this.bookingId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          if (res) {
            this.currentBooking = res.Data.ExternalMeeting;
            this.bookUser = res.Data.CreatedBy;

            this.timePeriod =
              this.currentBooking?.PersonalSchedule.TimeBreakDown.split(',');
          }
        },
      });
  }

  getBooked() {
    this.message = '';
    this.meeting$
      .getBookedExternalMeeting(this.bookingId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          if (res['Data'].length) {
            this.booking = res['Data'].find(
              (e: any) => e.Email == this.userEmail
            );
            if (!this.booking) {
              this.message = 'Your booking cannot be found';
            }
          } else {
            this.message = 'No booking found under this meeting';
          }
          this.pageLoading = false;
        },
      });
    this.pageLoading = false;
  }

  onSubmit() {
    let payload: RescheduleBookedExternalMeeting = {
      DurationInMinutes: this.booking.DurationInMinutes,
      TimeZone: this.timezone.name,
      SelectedDateAndTime: this.date,
      FullName: this.booking.FullName,
      Email: this.booking.Email,
      Location: this.booking.Location,
      CustomQuestionAnwsers: '',
      GuestEmails: [this.booking.GuestEmails],
      AdditionalInfo: this.questionForm.get('information')?.value,
      ExternalMeetingId: this.currentBooking.Id,
      ReasonForCancelling: '',
      ReasonForReSchedulling: this.questionForm.get('reason')?.value,
    };

    this.saveLoading = true;
    this.meeting$
      .rescheduleExternalBookedMeeting(this.booking.Id, payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          if (res['ResponseCode'] == '200') {
            this.toastr$.success(res.ResponseMessage, 'Success');
          } else {
            this.toastr$.error(res.ResponseMessage, 'Error');
          }
        },
        error: (err) => {
          this.toastr$.error(err.error.ResponseMessage || err.error, 'Error');
        },
      });
  }

  openCalendar(picker: MatDatepicker<Date>) {
    console.log('triggered');
    setTimeout(() => {
      picker.open();
    }, 500);
    // this._input.nativeElement.click()
  }

  getInitials(text: any) {
    return `${text.FirstName.slice(0, 1)}${text.LastName.slice(0, 1)}`;
    // return 'MA'
  }

  onKey(value: any) {
    this.timeZoneList = this.search(value);
  }

  search(value: any) {
    let filter = value.toLowerCase();
    return this.timeZoneListFilter.filter((option: any) =>
      option.name.toLowerCase().includes(filter)
    );
  }

  next(data: any) {
    // this.guests = data;
    this.step = this.step + 1;
    //  console.log(this.guests, this.step);
  }
}
