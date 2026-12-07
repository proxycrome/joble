import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { Subject, take, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environments';
import { Location } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store';
import { AgendaService } from 'src/app/suite/features/shared/services/agenda.service';
import { SaveAgendaComponent } from '../modals/save-agenda/save-agenda.component';
import {
  AgendaGenerationRequest,
  AgendaResponse,
  AgendaRunnerStatus,
  Profile,
} from 'src/app/suite/features/shared/models/meeting';
import { HttpErrorResponse } from '@angular/common/http';
import { selectAllTeamMembersByEmails } from '@store/team-member.store';
import { IMeeting } from 'src/app/suite/features/shared/models/project/meeting.model';

@Component({
  selector: 'app-meeting-agenda-page',
  templateUrl: './meeting-agenda-page.component.html',
  styleUrls: ['./meeting-agenda-page.component.scss'],
})
export class MeetingAgendaPageComponent implements OnInit, OnDestroy {
  @Input() data!: any;
  @Input() startGenerating = false;
  @Input() isPreview = false;
  @Input() isModal = false;

  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
  private unsubscribe$: Subject<void> = new Subject();

  @Input() temporary_id!: any;
  id: string | null = '';
  meetingId!: any;
  members!: string[];
  duration!: any;
  meeting_title: any;
  showAgenda: boolean = false;
  tenant: any;
  agenda: any;
  previousAgenda!: any;
  previousAgendaAttendeesObject: any;
  previousAgendaAttendees: any;
  @Output() isGenerated = new EventEmitter<boolean>();
  generating = false;
  generatingPreAgenda = false;
  generatedPreAgenda = false;
  @ViewChild('agendaPage', { static: false })
  agendaPage?: ElementRef<HTMLElement>;
  request?: AgendaGenerationRequest;
  loading = false;
  meeting?: IMeeting;
  @Output() exit = new EventEmitter<File>();
  subsequentMeetingId?: string;

  constructor(
    private location: Location,
    private dialog: MatDialog,
    private route: ActivatedRoute,
    private meetingService: MeetingService,
    private store: Store,
    private agendaService: AgendaService
  ) {}

  get generateText() {
    return this.agenda ? 'Regenerate Agenda' : 'Generate Agenda';
  }

  goBack() {
    this.location.back();
  }

  ngOnInit() {
    this.initTenantUsers();
    this.meetingId = this.route.snapshot.paramMap.get('id');
    this.id = this.route.snapshot.queryParams['meetingId'];
    this.subsequentMeetingId =
      this.route.snapshot.queryParams['subsequentMeetingId'];
    this.getAgenda();
    this.getPreviousData();

    this.agendaService.agendaRunnerState
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((state) => {
        this.generating = state.status === AgendaRunnerStatus.Running;
        this.generatingPreAgenda = state.status === AgendaRunnerStatus.Running;
        this.agenda = state.agenda;
        this.temporary_id = state.request?.temporary_meeting_id;
        this.request = state.request;
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private initTenantUsers() {
    this.store
      .select(AuthActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((comp) => {
        this.tenant = comp?.tenant.Subdomain;
      });
  }

  close() {
    this.isGenerated.emit(this.generatedPreAgenda);
  }

  generateAgenda(): void {
    if (!this.request) return;
    this.agendaService.startRunner(this.request);
  }

  getAgenda() {
    if (!this.meetingId) return;

    this.loading = true;
    this.meetingService
      .getAIData<AgendaResponse>(
        `/calendar/get-meeting-agenda/${this.meetingId}`
      )
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (data) => {
          let attendees: Profile[] = [];
          let ownerId = '';
          if (data.success) {
            if (data.attendees) {
              ownerId = data.attendees?.MeetingOwner?.Id ?? '';
              if (ownerId) {
                data.attendees.MeetingOwner.IsOwner = true;
                data.attendees[ownerId] = data.attendees.MeetingOwner;
              }

              // @ts-ignore
              delete data.attendees.MeetingOwner;
              data.attendeesObject = data?.attendees;
              attendees = Object.entries(data.attendees).map(
                ([key, value]: any) => ({
                  Id: value?.Id || key,
                  Email: value?.Email,
                  LastName: value?.LastName,
                  FirstName: value?.FirstName,
                  ProfilePictureUrl: value?.ProfilePictureUrl,
                  IsOwner: value.IsOwner || false,
                })
              );
            }

            const member_ids = attendees
              .map((d) => d.Id || d.auth_user_id)
              .filter((d) => !!d) as string[];

            this.request = {
              meeting_duration: 0,
              meeting_link: data.meeting_link ?? '',
              meeting_location: data.meeting_location ?? '',
              meeting_owner_id: ownerId,
              meeting_start_datetime: data.meeting_start_datetime ?? '',
              meeting_title: data.meeting_title ?? '',
              member_ids,
              subdomain: this.tenant,
              temporary_meeting_id: data.meeting_id ?? '',
            };
            this.agenda = { ...data, attendees };

            if (this.id) {
              this.getMeeting();
            } else {
              this.loading = false;
            }
          }
        },
        error: (error: HttpErrorResponse) => {
          if (error.status === 404) this.getMeeting();
          else this.loading = false;
        },
      });
  }

  getMeeting() {
    if (!this.id) return;
    this.loading = true;
    this.meetingService.getMeetingById(this.id).subscribe({
      next: (meeting) => {
        this.meeting = meeting;
        const request: AgendaGenerationRequest = {
          ...(this.request ?? ({} as any)),
          meeting_duration: meeting.MeetLength,
          meeting_start_datetime: meeting.StartDate,
          meeting_owner_id: meeting.CreatedBy,
          meeting_link: meeting.MeetingLink,
          meeting_location: meeting.Location,
          meeting_title: meeting.Name,
          member_ids: [
            ...(meeting.Members || []).map((d) => d.Id),
            meeting.CreatedBy,
          ],
          subdomain: this.tenant,
          temporary_meeting_id: meeting.MeetingId,
        };
        this.request = request;
        this.loading = false;
        this.meeting = meeting;
        this.store
          .select(
            selectAllTeamMembersByEmails(
              (meeting.Members || []).map((d) => d.Email)
            )
          )
          .pipe(take(1))
          .subscribe((members) => {
            this.request = {
              ...(this.request ?? ({} as any)),
              member_ids: [...members.map((d) => d.Id), meeting.CreatedBy],
            };
          });
      },
      error: (error) => {
        this.loading = false;
      },
    });
  }

  getPreviousData() {
    if (!this.meetingId) return;
    this.meetingService
      .getAIData(
        `/calendar/get-meeting-agenda-previous-minutes/${this.meetingId}`
      )
      .subscribe({
        next: (data: any) => {
          if (data.data) {
            this.previousAgenda = {
              meeting_summary: data.data.meeting_summary,
              meeting_conclusion: data.data.meeting_conclusion,
              meeting_key_points: data.data.meeting_key_points,
              action_items_assignments: data.data.action_items_assignments,
            };

            let previousAgendaAttendees = data.data.attendees;

            const ownerId = previousAgendaAttendees.MeetingOwner.Id;
            previousAgendaAttendees.MeetingOwner.IsOwner = true;
            previousAgendaAttendees[ownerId] =
              previousAgendaAttendees.MeetingOwner;

            delete previousAgendaAttendees.MeetingOwner;

            this.previousAgendaAttendeesObject = previousAgendaAttendees;
            this.previousAgendaAttendees = Object.entries(
              previousAgendaAttendees
            ).map(([key, value]: any) => ({
              Id: value?.Id || key,
              Email: value?.Email,
              LastName: value?.LastName,
              FirstName: value?.FirstName,
              ProfilePictureUrl: value?.ProfilePictureUrl,
              IsOwner: value.IsOwner || false,
            }));
          }
        },
        error: (error) => console.log(error),
      });
  }

  save() {
    this.dialog
      .open(SaveAgendaComponent, {
        panelClass: 'dialog-blue-shadow',
        data: {
          element: this.agendaPage?.nativeElement,
          title: this.data
            ? this.data?.meeting_title
            : this.agenda?.meeting_title,
          meetingId: this.id,
          subsequentMeetingId: this.subsequentMeetingId,
        },
      })
      .afterClosed()
      .subscribe((agendaPDF?: File) => {
        if (agendaPDF) {
          this.exit.emit(agendaPDF);
        }
      });
  }
}
