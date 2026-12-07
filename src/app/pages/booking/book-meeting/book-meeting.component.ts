import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  NO_ERRORS_SCHEMA,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import moment from 'moment';
import { finalize } from 'rxjs';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import {
  BookedExternalMeeting,
  BookingInformationStatus,
  ExternalMeetingOwnerDTO,
  IExternalMeeting,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { FormBuilder, FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';
import { SharedPipeModule } from '../../../suite/features/shared/pipes/shared-pipe.module';
import { BookingModule } from '../booking.module';

@Component({
  selector: 'app-book-meeting',
  templateUrl: './book-meeting.component.html',
  styleUrls: ['./book-meeting.component.scss'],
  standalone: true,
  imports: [NgIf, BookingModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
})
export class BookMeetingComponent {
  public meetingId: string;
  public meeting?: IExternalMeeting;
  public meetingOwner?: ExternalMeetingOwnerDTO;
  public meetingOwnerCompany?: any;
  public meetingLocation = '';
  public loading = false;
  public errorMessage = '';
  public bookedMeeting?: BookedExternalMeeting;
  public infoStatus = BookingInformationStatus.Scheduled;

  constructor(
    private readonly meetingService: MeetingService,
    private readonly route: ActivatedRoute,
    private readonly fb: FormBuilder
  ) {
    this.meetingId = this.route.snapshot.params['id'];
    this.getMeeting();
  }

  getMeeting() {
    if (this.loading) return;

    this.loading = true;
    this.meetingService
      .getExternalMeetingbyId(this.meetingId)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (response) => {
          if (response) {
            const meeting = response.Data.ExternalMeeting as IExternalMeeting;
            // if (this.meeting?.ExternalMeetingTimeBreakDowns?.length) {
            //   this.computeTimePeriods();
            // }

            if (meeting.IsLocked) {
              this.errorMessage = 'This meeting has been locked by the Creator';
              return;
            }

            if (meeting.CanBookEndDate) {
              let today = moment(meeting.CanBookEndDate).isBefore();
              if (today) {
                this.errorMessage =
                  'This Meeting has exceeded its booking time';
                return;
              }
            }

            this.meeting = meeting;
            this.meetingOwner = response.Data.CreatedBy;
            this.meetingOwnerCompany = response.Data.CompanyDetails;
            const location = (this.meeting.Location || '').toLowerCase();
            this.meetingLocation =
              location === 'online'
                ? 'Joble Video Conferencing'
                : this.meeting.Location;
          }
        },
        error: (err) => {
          this.errorMessage = httpErrorMessage(err);
        },
      });
  }
}
