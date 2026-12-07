import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import {
  BookedExternalMeeting,
  BookingInformationStatus,
  IExternalMeeting,
  ITimezone,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-booking-information',
  templateUrl: './booking-information.component.html',
  styleUrls: ['./booking-information.component.scss'],
})
export class BookingInformationComponent implements OnInit {
  @Input({ required: true }) status!: BookingInformationStatus;
  @Input() meeting?: IExternalMeeting;
  @Input() selectedTime: string = '13:30';
  @Input() selectedDate: Date | string = new Date();
  @Input() selectedTimezone!: string;
  @Input() bookedMeeting!: BookedExternalMeeting;
  @Input() location: string = 'Joble Video Conference';

  public endTime = '';
  public guestEmails = '';
  public readonly imageAssets = environment.assetsImagesBaseUrl;
  public readonly BookingInformationStatus = BookingInformationStatus;

  constructor(
    private readonly router: Router,
    private readonly toast: ToastrService
  ) {}

  ngOnInit(): void {
    this.setEndTime();
    this.guestEmails = Array.isArray(this.bookedMeeting.GuestEmails)
      ? this.bookedMeeting.GuestEmails.join(', ')
      : this.bookedMeeting.GuestEmails;
  }

  setEndTime() {
    const [hours, minutes] = this.selectedTime.split(':').map((d) => Number(d));
    const date = moment();
    date.set('hours', hours).set('minutes', minutes);
    date.add(this.meeting?.MeetingDuration, 'minutes');
    this.endTime = date.format('HH:mm');
  }

  getStarted() {
    window.open('https://joble.app/', '_blank');
  }

  onCopy() {
    this.toast.success('Copied');
  }
}
