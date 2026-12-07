import { Clipboard } from '@angular/cdk/clipboard';
import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store';
import { selectMeetingById } from '@store/meeting.store';
import { selectTeamMemberById } from '@store/team-member.store';
import * as Highcharts from 'highcharts';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { Subject, take, takeUntil, tap } from 'rxjs';
import { MeetingEfficiencyResponse } from 'src/app/suite/features/shared/models/ai-models';
import {
  BookedExternalMeeting,
  CustomQuestionAnswer,
  IExternalMeeting,
  IMeeting,
  IMeetingQueryParam,
  ITeamMember,
  ProposedDateDetail,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { AiService } from 'src/app/suite/features/shared/services/ai.service';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { PersistUserService } from 'src/app/suite/features/shared/services/persist-user.service';
import { environment } from 'src/environments/environments';
import { CancelMeetingComponent } from '../../../../../modals/cancel-meeting/cancel-meeting.component';
import { ConfirmationModalComponent } from '../../../../../modals/confirmation-modal/confirmation-modal.component';
import { EditExternalBookedMeetingComponent } from '../../../../../modals/edit-external-booked-meeting/edit-external-booked-meeting.component';
import { MeetingAttendeesComponent } from '../../../../../modals/meeting-attendees/meeting-attendees.component';
import { NewProposalComponent } from '../../../../../modals/new-proposal/new-proposal.component';
import { MeetingNoteContainer } from 'src/app/suite/features/shared/models/meeting';
import { TranscriptService } from 'src/app/suite/features/shared/services/transcript.service';

@Component({
  selector: 'app-event-detail',
  templateUrl: './event-detail.component.html',
  styleUrls: ['./event-detail.component.scss'],
})
export class EventDetailComponent {
  @ViewChild('attendees', { static: false }) attendees!: ElementRef;
  @Input() event!: IMeeting | BookedExternalMeeting;
  @Output() closeEvent = new EventEmitter<boolean>();
  userId!: string;
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  private unsubscribe$: Subject<void> = new Subject();
  currentPage: number = 0;
  meetingPerPage: number = 4;
  totalPages: number = 1;
  meetingsFilter: IMeeting[] = [];
  startDate: Date | any = moment().toDate();
  endDate: Date | any = moment().add(30, 'm').toDate();
  externalTeamMembers: any = [];
  highcharts = Highcharts;
  chartOptions: any;
  showAttendees: boolean = false;
  attendeesRowCount: number = 0;
  attachments!: string[];
  meetingOwner?: TeamMemberModel;
  timezone?: string;
  currentUser?: UserModel | null;
  members: TeamMemberModel[] = [];
  proposer?: TeamMemberModel | null = null;
  processingProposal = false;
  subdomain = '';
  skillMatch?: MeetingEfficiencyResponse;
  efficiencyList: { title: string; score: number }[] = [];
  notes: MeetingNoteContainer[] = [];
  overAllEfficiencyScore = 0;

  constructor(
    private store: Store,
    private dialog: MatDialog,
    private meetingService: MeetingService,
    private toastr: ToastrService,
    private router: Router,
    private persist$: PersistUserService,
    private clipboard: Clipboard,
    private readonly aiService: AiService,
    private readonly transcriptService: TranscriptService
  ) {
    this.initTenantUsers();
  }

  ngOnInit(): void {
    this.initChartOptions();

    this.store
      .select(selectMeetingById(this.event.fID || this.event.Id))
      .subscribe((meeting) => {
        if (meeting) {
          this.event = meeting;

          if ('ExternalMeeting' in this.event) {
            // if (this.event.GuestEmails) {
            //   const emails = (this.event.GuestEmails || '').split(',');
            //   this.store
            //     .select(selectAllTeamMembersByEmails(emails))
            //     .subscribe((members) => {
            //       this.members = this.members.filter(
            //         (d) => !members.find((member) => member.Email === d.Email)
            //       );
            //       this.members = [...this.members, ...members];
            //     });
            // }
          } else {
            this.meetingOwner = this.event.MeetingOwner as any;
            if (
              (!this.meetingOwner || !this.meetingOwner.Id) &&
              this.event.CreatedBy
            ) {
              this.store
                .select(selectTeamMemberById(this.event.CreatedBy))
                .pipe(take(1))
                .subscribe((member) => (this.meetingOwner = member));
            }
          }
          this.setMembers();
        }
      });

    if ('ExternalMeeting' in this.event) {
    } else {
      this.attachments = this.event.AttachmentUrls ?? [];
      this.meetingOwner = this.event.MeetingOwner as any;

      if (
        (!this.meetingOwner || !this.meetingOwner.Id) &&
        this.event.CreatedBy
      ) {
        this.store
          .select(selectTeamMemberById(this.event.CreatedBy))
          .pipe(take(1))
          .subscribe((member) => (this.meetingOwner = member));
      }
    }

    this.fetchAIMeetingNotes();
    this.fetchPersonalNotes();
    this.getOverallEfficiency();
  }

  close() {
    this.closeEvent.emit(false);
  }

  ngAfterViewInit(): void {}

  private initTenantUsers() {
    this.store
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((comp) => {
        console.log(comp);
        if (comp) {
          this.userId = comp.user.Id;
          this.subdomain = comp.tenant.Subdomain;
        }
      });

    this.store
      .select(AuthActions.selectCurrentUser)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((user) => {
        this.currentUser = user;
      });
  }

  getEfficiency() {
    const payload = {
      meeting_id: this.meetingId,
      added_participants: this.members.map((member) => member.Id),
    };

    this.aiService
      .getPostMeetingEfficiency(payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.skillMatch = response;
            this.efficiencyList = Object.entries(
              response.skill_distribution
            ).map(([key, value]) => ({ title: key, score: value }));
            this.initChartOptions();
          }
        },
        error: (err: HttpErrorResponse) => {},
      });
  }

  getOverallEfficiency() {
    if (!this.meetingId) return;
    const payload = {
      meeting_id: this.meetingId,
    };

    this.aiService
      .getOverallMeetingEfficiency(payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          this.overAllEfficiencyScore = response.efficiency_score || 0;
        },
        error: (err: HttpErrorResponse) => {},
      });
  }

  deleteMeeting() {
    if ('ExternalMeeting' in this.event) return;
    this.confirmationDialog(
      this.event,
      `Are you sure you want to delete this meeting (${this.event.Name})?`,
      'Delete Meeting'
    );
  }

  cancelMeeting() {
    this.cancelDialog(this.event as any, 'Cancel Meeting');
  }

  confirmationDialog(meeting: IMeeting, question: string, key: string): void {
    const dialogRef = this.dialog.open(ConfirmationModalComponent, {
      data: { question: question, key: key },
      panelClass: 'confirmation-modal',
    });
    dialogRef
      .afterOpened()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => {});
    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((result) => {
        if (result) {
          this.meetingService
            .deleteMeeting(meeting.Id, this.userId)
            .pipe(take(1))
            .subscribe({
              next: () => {
                this.getMeetingsWithParameters();
                this.toastr.info('The Meeting is Deleted');
              },
              error: (err: HttpErrorResponse) => {
                const errorMessage =
                  err?.error?.ResponseMessage ||
                  'An error occurred. Kindly try again later';
                this.toastr.error(errorMessage, 'Oops!');
              },
            });
        }
      });
  }

  cancelDialog(meeting: IMeeting, key: string): void {
    const dialogRef = this.dialog.open(CancelMeetingComponent, {
      data: { key: key },
      panelClass: 'confirmation-modal',
    });
    dialogRef
      .afterOpened()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => {});
    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((result) => {
        if (result) {
          this.meetingService
            .cancelMeeting(meeting.Id, this.userId, result?.message)
            .pipe(take(1))
            .subscribe({
              next: () => {
                this.getMeetingsWithParameters();
                this.toastr.info('The Meeting is Canceled');
              },
              error: (err: HttpErrorResponse) => {
                const errorMessage =
                  err?.error?.ResponseMessage ||
                  'An error occurred. Kindly try again later';
                this.toastr.error(errorMessage, 'Oops!');
              },
            });
        }
      });
  }

  getMeetingsWithParameters() {
    this.currentPage = 0;
    if (this.userId) {
      const endDate = moment(this.endDate).toISOString();
      const queryParams: IMeetingQueryParam = {
        startDate: moment(this.startDate).toISOString(),
        endDate,
      };
      this.meetingService
        .getMeetings(this.userId, queryParams)
        .pipe(
          takeUntil(this.unsubscribe$),
          tap(async (data: any) => {
            this.meetingsFilter = await this.setMeetings(data);
            this.filterbyDate();
          })
        )
        .subscribe();
    }
  }

  async setMeetings(meeting: any) {
    const dailyMeetings = meeting.filter(
      (e: any) => e?.HasCustomFrequency || e?.Frequency === 'Daily'
    );

    return meeting;
  }

  filterbyDate() {
    const startIndex = this.currentPage * this.meetingPerPage;
    const endIndex = startIndex + this.meetingPerPage;
    this.totalPages = Math.ceil(
      this.meetingsFilter.length / this.meetingPerPage
    );
    // this.meetings = this.meetingsFilter.slice(startIndex, endIndex);
  }

  gotoAgenda(id: string): void {
    if ('ExternalMeeting' in this.event) return;
    this.close();
    this.router.navigate(['/suite/pkg/calendar/meeting-agenda', id], {
      queryParams: {
        meetingId: this.event.Id,
        subsequentMeetingId: this.event.SubsequentMeetingDates?.at(0),
      },
    });
  }

  joinMeeting() {
    this.persist$.updateMeetingUser({ link: this.meetingLink });
  }

  getData(data: any, path: string) {
    const keys = path.split('.');
    let result = data;
    for (const key of keys) {
      result = result[key];
      if (result === undefined) {
        return undefined;
      }
    }

    return result;
  }

  async initChartOptions() {
    this.chartOptions = {
      chart: {
        plotBackgroundColor: null,
        plotBorderWidth: null,
        plotShadow: false,
        type: 'pie',
      },
      title: {
        text: null,
      },
      credits: {
        enabled: false,
      },
      accessibility: {
        point: {
          valueSuffix: '%',
        },
      },
      subtitle: {
        useHTML: true,
        text: `<span style="font-size: 0.8rem">${
          this.skillMatch?.overall_skill_match ?? 0
        }%</span>`,
        floating: true,
        verticalAlign: 'middle',
        style: {
          fontWeight: '600',
          fontSize: '14px',
          color: '#4AD2C9',
        },
        y: 15,
      },
      tooltip: {
        enabled: false,
      },
      plotOptions: {
        series: {
          borderWidth: 0,
          colorByPoint: false,
          type: 'pie',
          size: '100%',
          innerSize: '80%',
          dataLabels: {
            enabled: false,
            crop: false,
            distance: '-10%',
            style: {
              fontWeight: '600',
              fontSize: '14px',
              backgroundColor: '#4AD2C9',
            },
            connectorWidth: 0,
          },
        },
      },
      colors: ['#3C76F1', '#4AD2C9'],

      series: [
        {
          data: [
            {
              name: '',
              y: this.skillMatch?.overall_skill_match ?? 0,
              color: '#4AD2C9',
            },
            // {
            //   name: '',
            //   y: 20,
            //   color: '#000000',
            // },
          ],
        },
      ],
    };
  }

  copyMeetingLink(url: string | any) {
    this.clipboard.copy(url);
    this.toastr.info('Link copied to clipboard');
  }

  calculateItemsPerRow(): void {
    if (!this.attendees) return;
    const containerWidth = this.attendees.nativeElement.offsetWidth;
    const chipWidth =
      this.attendees.nativeElement.querySelector('.attendee')?.offsetWidth;

    if (containerWidth && chipWidth) {
      this.attendeesRowCount = Math.floor(containerWidth / (chipWidth + 12)); // 8px is the gap
    }
  }

  get MeetingOrganizer() {
    if (this.isExternalMeeting && 'FullName' in this.event) {
      return this.event.FullName as string;
    }

    const owner = this.meetingOwner;
    return owner?.Id === this.userId
      ? 'You'
      : `${owner?.FirstName || ''} ${owner?.LastName || ''}`.trim();
  }

  get externalEvent() {
    return 'ExternalMeeting' in this.event
      ? (this.event.ExternalMeeting as IExternalMeeting & {
          MeetingLink: string;
        })
      : null;
  }

  get isExternalMeeting() {
    return 'ExternalMeetingId' in this.event;
  }

  get meetingName() {
    const event = this.event as any;
    return this.isExternalMeeting
      ? this.externalEvent?.MeetingName
      : event.Name;
  }

  get meetingLinkOrLocation() {
    if (this.externalEvent) {
      return this.externalEvent.Location.toLowerCase() === 'online'
        ? this.externalEvent.MeetingLink
        : this.externalEvent.Location;
    }

    const event = this.event as any;
    return this.event?.Location?.toLowerCase() === 'online'
      ? event.MeetingLink
      : event?.Location;
  }

  get meetingStartDate() {
    if (this.isExternalMeeting && 'SelectedDateAndTime' in this.event) {
      return this.event.SelectedDateAndTime as string;
    }
    return this.event.StartDate;
  }

  get meetingEndDate() {
    return this.event.EndDate;
  }

  reschedule() {
    if (this.isExternalMeeting && 'ReScheduleMeetingLink' in this.event) {
      window.location.href = this.event.ReScheduleMeetingLink as string;
      return;
    }
  }

  get OrganizerText() {
    if (this.isExternalMeeting) {
      return 'Booked by';
    }

    return 'Organised by';
  }

  setMembers(): void {
    let members: TeamMemberModel[] = [];
    if ('ExternalMeeting' in this.event) {
      members =
        this.currentUser && this.currentUser.userProfile
          ? [this.currentUser?.userProfile as any, this.externalOrganizer]
          : [];
      if (this.event.GuestEmails) {
        const guests: string = this.event.GuestEmails as any;

        if (guests) {
          for (const email of guests.split(',')) {
            members.push({
              FirstName: '',
              LastName: '',
              Email: email.trim(),
              Id: '',
              IsExternal: true,
            });
          }
        }
      }
      members.push(...this.event.InternalMembers);
    } else {
      members = [
        ...(this.meetingOwner ? [this.meetingOwner] : []),
        ...[...((this.event?.Members as any) ?? [])].filter(
          (d) => d.Id !== this.meetingOwner?.Id
        ),
      ];
    }
    this.members = members;
    this.getEfficiency();
  }

  get remainderMemberCount() {
    return this.members.length - 10;
  }

  get hasMembers() {
    return this.members.length > 0;
  }

  get hasMoreMembers() {
    return this.remainderMemberCount > 0;
  }

  openAttendees() {
    this.dialog.open(MeetingAttendeesComponent, {
      minWidth: '400px',
      maxWidth: '500px',
      minHeight: '350px',
      maxHeight: '65vh',
      position: { top: '50px' },
      data: this.members,
    });
  }

  get organizerEmail() {
    return 'Email' in this.event ? this.event.Email ?? '' : '';
  }

  get organizerPhone() {
    return 'Location' in this.event ? this.event.Location ?? '' : '';
  }

  get questions(): CustomQuestionAnswer[] {
    return 'CustomQuestionAnswer' in this.event
      ? (this.event.CustomQuestionAnswer as any)
      : [];
  }

  get meetingId() {
    if ('ExternalMeeting' in this.event)
      return this.event.ExternalMeeting.MeetingId;
    return this.event.MeetingId;
  }

  get meetingLink() {
    if ('ExternalMeeting' in this.event)
      return this.event.ExternalMeeting.MeetingLink;
    return this.event.MeetingLink;
  }

  get frequency() {
    if ('ExternalMeeting' in this.event) return '';

    return (
      this.event?.CustomFrequency?.RepeatEvery ||
      this.event?.Frequency ||
      'Custom Meeting'
    );
  }

  get acceptedCount() {
    if ('ExternalMeeting' in this.event) return 0;

    return this.event?.MeetingResponse?.Accepted || 0;
  }

  get rejectedCount() {
    if ('ExternalMeeting' in this.event) return 0;

    return this.event?.MeetingResponse?.Rejected || 0;
  }

  get waitingCount() {
    if ('ExternalMeeting' in this.event) return 0;

    return this.event?.MeetingResponse?.Pending || 0;
  }

  get isOwner() {
    if ('ExternalMeeting' in this.event) return false;

    return this.event?.CreatedBy === this.userId;
  }

  get externalOrganizer() {
    const user: ITeamMember = {
      FirstName: '',
      LastName: '',
      Address: '',
      Bio: '',
      Country: '',
      Email: '',
      Id: '',
      IsVerified: false,
      IsExternal: true,
      PhoneNumber: '',
      State: '',
    };

    if ('ExternalMeeting' in this.event) {
      user.FirstName = this.event.FullName;
      user.Email = this.event.Email;
      user.PhoneNumber = this.event.Location;
    }

    return user;
  }

  openProposeMeeting() {
    this.dialog.open(NewProposalComponent, {
      data: this.event,
      width: '30em',
      maxWidth: '30em',
    });
  }

  openEditExternalMeeting() {
    this.dialog.open(EditExternalBookedMeetingComponent, {
      data: this.event,
      width: '100%',
      maxWidth: '500px',
      disableClose: true,
    });
  }

  get meetingCalendarId() {
    if ('ExternalMeeting' in this.event) return this.event.Id;

    if (
      this.event.SubsequentMeetingDates &&
      this.event.SubsequentMeetingDates[0]
    ) {
      return this.event.SubsequentMeetingDates[0].Id;
    }
    return this.event.Id;
  }

  get proposal(): ProposedDateDetail | undefined | null {
    if ('ExternalMeeting' in this.event) return null;
    return this.event.ProposedDateDetail;
  }

  get proposerName() {
    if (!this.proposer) return '';

    return `${this.proposer.FirstName ?? ''} ${
      this.proposer.LastName ?? ''
    }`.trim();
  }

  gotoReport(route = 'summary') {
    this.close();
    this.router.navigateByUrl(
      `/suite/pkg/calendar/report/${this.event.Id}/${route}`
    );
  }

  toMeeting(meeting: any): IMeeting {
    return meeting;
  }

  fetchPersonalNotes() {
    if (!this.meetingId || !this.currentUser) return;

    this.meetingService
      .getMeetingNotes({
        rtcMeetingId: this.meetingId!,
        userId: this.currentUser.Id,
      })
      .subscribe({
        next: (response) => {
          if (Array.isArray(response.Data)) {
            const notes = this.notes;
            notes.push(
              ...response.Data.map((d) => ({
                MeetingNote: d,
                createdAt: d.CreatedAt,
              }))
            );

            this.notes = notes.sort(
              (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime()
            );
          }
        },
        error: (err) => {},
      });
  }

  fetchAIMeetingNotes(page = 1) {
    if (!this.meetingId) return;
    this.transcriptService.fetchMeetingNotes(this.meetingId, page).subscribe({
      next: (response) => {
        const notes = this.notes;
        notes.push(
          ...response.items
            .filter((d) => !!d.meeting_notes.meeting_notes)
            .map((d) => ({
              AINote: d,
              createdAt: d.created_at,
            }))
        );
        this.notes = notes.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      },
      error: (err) => {},
    });
  }
}
