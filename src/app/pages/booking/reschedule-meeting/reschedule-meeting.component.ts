import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  isDevMode,
  NO_ERRORS_SCHEMA,
} from '@angular/core';
import { CommonModule, NgIf } from '@angular/common';
import {
  BookedExternalMeeting,
  BookingInformationStatus,
  ExternalMeetingOwnerDTO,
  IExternalMeeting,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from 'src/app/suite/features/shared/services/auth.service';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { finalize, map, switchMap } from 'rxjs';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { BookingModule } from '../booking.module';

@Component({
  selector: 'app-reschedule-meeting',
  standalone: true,
  imports: [BookingModule, NgIf],
  templateUrl: './reschedule-meeting.component.html',
  styleUrls: ['./reschedule-meeting.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
})
export class RescheduleMeetingComponent {
  public meetingId: string;
  public meeting?: IExternalMeeting;
  public meetingOwner?: ExternalMeetingOwnerDTO;
  public meetingOwnerCompany?: any;
  public meetingLocation = '';
  public guestEmails: string[] = [];
  public loading = false;
  public errorMessage = '';
  public bookedMeeting?: BookedExternalMeeting;
  public infoStatus = BookingInformationStatus.Rescheduled;

  constructor(
    private readonly authService: AuthService,
    private readonly meetingService: MeetingService,
    private readonly route: ActivatedRoute
  ) {
    this.meetingId = this.route.snapshot.params['id'];
    this.setSubdomain();
    this.getMeeting();
  }

  setSubdomain() {
    const subdomain = isDevMode()
      ? 'localhost'
      : window.location.host.split('.').at(0) ?? 'api';
    this.authService.subdomain.next(subdomain);
  }

  getMeeting() {
    this.loading = true;
    this.meetingService
      .getBookedExternalMeetingById(this.meetingId)
      .pipe(
        switchMap((response) => {
          return this.meetingService
            .getExternalMeetingbyId(response.Data.ExternalMeetingId)
            .pipe(
              map((response1) => ({
                bookedMeeting: response.Data,
                externalMeeting: response1.Data,
              }))
            );
        }),
        finalize(() => (this.loading = false))
      )
      .subscribe({
        next: ({ bookedMeeting, externalMeeting }) => {
          this.bookedMeeting = bookedMeeting;
          this.meeting = externalMeeting.ExternalMeeting;
          this.meetingOwner = externalMeeting.CreatedBy;
          const location = (this.meeting.Location || '').toLowerCase();
          this.meetingLocation =
            location === 'online'
              ? 'Joble Video Conferencing'
              : this.meeting.Location;
        },
        error: (err) => {
          this.errorMessage = httpErrorMessage(err);
        },
      });
  }
}
