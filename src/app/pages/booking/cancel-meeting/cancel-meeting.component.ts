import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  isDevMode,
  NO_ERRORS_SCHEMA,
} from '@angular/core';
import {
  BookedExternalMeeting,
  BookingInformationStatus,
  ExternalMeetingOwnerDTO,
  IExternalMeeting,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import { ActivatedRoute } from '@angular/router';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { SvgIconComponent } from 'src/app/suite/features/shared/components/svg-icon/svg-icon.component';
import { SharedPipeModule } from 'src/app/suite/features/shared/pipes/shared-pipe.module';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FirstLetterCapitalizeDirective } from 'src/app/suite/features/shared/directives/first-letter-capitalize.directive';
import {
  NgIf,
  NgSwitch,
  NgSwitchCase,
  NgTemplateOutlet,
} from '@angular/common';
import { BookingModule } from '../booking.module';
import { AuthService } from 'src/app/suite/features/shared/services/auth.service';
import { finalize, map, switchMap } from 'rxjs';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { FormsModule } from '@angular/forms';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

enum CancelMeetingViews {
  Main,
  Information,
}

@Component({
  selector: 'app-cancel-meeting',
  standalone: true,
  imports: [
    SvgIconComponent,
    BookingModule,
    SharedPipeModule,
    MatFormFieldModule,
    MatInputModule,
    FirstLetterCapitalizeDirective,
    NgSwitch,
    NgSwitchCase,
    NgTemplateOutlet,
    NgIf,
    FormsModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './cancel-meeting.component.html',
  styleUrls: ['./cancel-meeting.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
})
export class CancelMeetingComponent {
  public currentView = CancelMeetingViews.Main;
  public processing = false;
  public endTime = '';
  public readonly CancelMeetingViews = CancelMeetingViews;
  public readonly infoStatus = BookingInformationStatus.Cancelled;

  public meetingId: string;
  public meeting?: IExternalMeeting;
  public meetingOwner?: ExternalMeetingOwnerDTO;
  public meetingOwnerCompany?: any;
  public meetingLocation = '';
  public guestEmails: string[] = [];
  public loading = false;
  public errorMessage = '';
  public bookedMeeting?: BookedExternalMeeting;
  public reason = '';

  constructor(
    private readonly authService: AuthService,
    private readonly meetingService: MeetingService,
    private readonly route: ActivatedRoute,
    private readonly toast: ToastrService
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

  setBookedEndTime() {
    if (!this.bookedMeeting) return;

    const date = moment(this.bookedMeeting.SelectedDateAndTime);
    date.add(this.meeting?.MeetingDuration, 'minutes');
    this.endTime = date.format('hh:mm A');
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
          this.setBookedEndTime();
        },
        error: (err) => {
          this.errorMessage = httpErrorMessage(err);
        },
      });
  }

  cancelMeeting() {
    if (this.processing) return;
    if (!this.bookedMeeting) return;

    this.processing = true;
    this.meetingService
      .cancelExternalBookedMeeting(this.bookedMeeting?.Id, this.reason)
      .pipe(finalize(() => (this.processing = false)))
      .subscribe({
        next: (response) => {
          this.currentView = CancelMeetingViews.Information;
        },
        error: (err) => {
          this.toast.error(httpErrorMessage(err));
        },
      });
  }
}
