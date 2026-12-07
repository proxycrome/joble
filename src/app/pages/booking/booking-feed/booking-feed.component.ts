import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  NO_ERRORS_SCHEMA,
} from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { BookedExternalMeeting } from 'src/app/suite/features/shared/models/project/meeting.model';
import { SvgIconComponent } from 'src/app/suite/features/shared/components/svg-icon/svg-icon.component';
import { SharedPipeModule } from 'src/app/suite/features/shared/pipes/shared-pipe.module';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { NativeDateModule } from '@angular/material/core';
import { AvatarModule } from 'src/app/suite/features/shared/components/avatar/avatar.module';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { Store } from '@ngrx/store';
import { selectCurrentUser } from '@store/auth.store';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { ToastrService } from 'ngx-toastr';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import moment from 'moment';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-booking-feed',
  standalone: true,
  imports: [
    NgFor,
    SvgIconComponent,
    SharedPipeModule,
    MatDatepickerModule,
    NativeDateModule,
    AvatarModule,
    NgIf,
  ],
  templateUrl: './booking-feed.component.html',
  styleUrls: ['./booking-feed.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
})
export class BookingFeedComponent {
  public selectedBooking?: BookedExternalMeeting;
  public selectedBookingEndTime = '';
  public selectedBookingLocation = '';
  public selectedDate: Date | string | null = null;
  public maxDate = new Date();
  public minDate = new Date();
  public member?: UserModel | null;
  public bookings: BookedExternalMeeting[] = [];
  public loading = false;

  constructor(
    private readonly meetingService: MeetingService,
    private readonly store: Store,
    private readonly toast: ToastrService
  ) {
    this.store.select(selectCurrentUser).subscribe((user) => {
      this.member = user;
      if (user) this.getBookings(user.Id);
    });
  }

  getBookings(userId: string) {
    this.loading = true;
    this.meetingService
      .getBookedExternalMeetingByUserid(userId)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (response) => {
          this.bookings = response.Data;
          this.selectBooking(this.bookings[0]);
        },
        error: (err) => {
          this.toast.error(httpErrorMessage(err));
        },
      });
  }

  selectBooking(booking: BookedExternalMeeting) {
    const startDate = moment(booking.SelectedDateAndTime);
    const endDate = moment(booking.SelectedDateAndTime).add(
      booking.ExternalMeeting.MeetingDuration,
      'minutes'
    );
    this.selectedBookingEndTime = endDate.format('hh:mm A');
    this.selectedBooking = booking;
    this.selectedBookingLocation =
      booking.ExternalMeeting.Location.toLowerCase() === 'online'
        ? 'Joble Video Conference'
        : booking.ExternalMeeting.Location;
    this.minDate = startDate.startOf('days').toDate();
    this.maxDate = this.minDate;
    this.selectedDate = booking.SelectedDateAndTime;
  }
}
