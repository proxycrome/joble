import { CommonModule } from '@angular/common';
import { Component, type OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import * as moment from 'moment';
import { of, Subject, switchMap, takeUntil } from 'rxjs';
import {
  AcceptOrRejectNewProposedDateOrTimeRequest,
  acceptorrejectPayload,
  responseParams,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import * as AuthActions from '@store/auth.store';
import { ToastrService } from 'ngx-toastr';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';

@Component({
  selector: 'app-reply',
  templateUrl: './reply.component.html',
  styleUrls: ['./reply.component.scss'],
})
export class ReplyComponent implements OnInit {
  private unsubscribe$: Subject<void> = new Subject();
  type: string = '';
  params: any;
  pageLoading: boolean = true;

  meetingName: string = 'Meeting Name';
  meetingDate: Date = new Date();

  proposeDate: Date = new Date();
  meetingData: any;
  subdomain: any;
  userId: any;

  constructor(
    private meeting$: MeetingService,
    private route$: ActivatedRoute,
    private store: Store,
    private toastr: ToastrService
  ) {
    this.route$.queryParams.subscribe((param) =>
      param['MeetingId'] ? (this.params = param) : null
    );
    this.store
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(
        takeUntil(this.unsubscribe$),
        switchMap((comp) => {
          this.userId = comp?.Id;
          this.subdomain = comp?.tenant.Subdomain;
          return of([]);
        })
      )
      .subscribe();
  }

  ngOnInit(): void {
    if (this.params) {
      this.pageLoading = true;
      this.getMeetingDetails();
      // this.type = this.params['type']
      this.type = this.params['ResponseType'];
    }
  }

  getMeetingDetails() {
    this.meeting$
      .getMeetingById(this.params.MeetingId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          if (res) {
            this.meetingData = res;
            this.meetingName = res.Name;
            this.meetingDate = res.StartDate;
          }

          switch (this.type) {
            case 'propose':
              this.pageLoading = false;
              break;
            case 'acceptproposal':
            case 'rejectproposal':
              this.acceptOrRejectProposedNewDateAndTime();
              break;
            default:
              this.reply();
          }
        },
        error: (err) => {
          this.pageLoading = false;
        },
      });
  }

  reply() {
    let payload: responseParams = {
      MeetingId: this.meetingData.Id,
      AcceptedUserEmail: this.params.AcceptedUserEmail,
      ResponseType: this.type,
      subdomain: this.subdomain,
      Invitee: this.params.Invitee,
      InviteeEmail: this.params.InviteeEmail,
      AcceptedUser: this.params.AcceptedUser,
    };
    this.meeting$
      .processMeetingResponse(payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          //   this.type = 'sent';
          this.pageLoading = false;
        },
        error: (err) => {
          this.pageLoading = false;
        },
      });
  }

  processProposal(payload: any) {
    this.pageLoading = true;
    this.meeting$.proposeNewDateAndTimeForMeeting(payload).subscribe({
      next: (res: any) => {
        this.type = 'proposed';
        this.pageLoading = false;
      },
      error: (err) => {
        this.pageLoading = false;
      },
    });
  }

  acceptOrRejectProposedNewDateAndTime() {
    const payload: AcceptOrRejectNewProposedDateOrTimeRequest = {
      NewProposedEndDateAndTime: this.params.NewProposedEndDateAndTime,
      NewProposedStartDateAndTime: this.params.NewProposedStartDateAndTime,
      MeetingId: this.params.MeetingId,
      RequesterEmail: this.params.RequesterEmail,
      Reason: this.params.Reason,
      Accepted: this.type === 'acceptproposal',
      Subdomain: this.subdomain,
      UserId: this.params.MeetingOwnerId,
    };

    this.meeting$
      .AcceptOrRejectNewProposedDateOrTime(payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.pageLoading = false;
        },
        error: (err) => {
          this.pageLoading = false;
          this.toastr.error(httpErrorMessage(err));
        },
      });
  }

  get message() {
    switch (this.type) {
      case 'yes':
        return 'The meeting organiser will be notified that you have accepted the invitation';
      case 'no':
        return 'The meeting organiser will be notified that you have rejected the invitation';
      case 'proposed':
        return 'The meeting organiser will be notified that you have proposed a new date for the invitation';
      case 'acceptproposal':
        return 'You have accepted the new proposed meeting date and time';
      case 'rejectproposal':
        return 'You have rejected the new proposed meeting date and time';
      default:
        return '';
    }
  }
}
