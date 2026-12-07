import { Component, OnDestroy, OnInit } from '@angular/core';
import { environment } from 'src/environments/environments';
import { Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import {
  BookedExternalMeeting,
  IMeeting,
} from 'src/app/suite/features/shared/models/project/meeting.model';
import { Store } from '@ngrx/store';
import * as MeetingStore from '@store/meeting.store';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import { selectCurrentUser } from '@store/auth.store';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { TranscriptService } from 'src/app/suite/features/shared/services/transcript.service';
import { SummaryComponent } from './children/summary/summary.component';
import { AnalyticsComponent } from './children/analytics/analytics.component';
import { MeetingNoteContainer } from 'src/app/suite/features/shared/models/meeting';
import { AiService } from 'src/app/suite/features/shared/services/ai.service';
import {
  MeetingAttendanceResponse,
  MeetingEffectivenessResponse,
  MeetingEfficiencyResponse,
  MeetingEngagementResponse,
  MeetingMetricResponse,
  MeetingPunctualityResponse,
} from 'src/app/suite/features/shared/models/ai-models';
import { HttpErrorResponse } from '@angular/common/http';
@Component({
  selector: 'app-meeting-report',
  templateUrl: './meeting-report.component.html',
  styleUrls: ['./meeting-report.component.scss'],
})
export class MeetingReportComponent implements OnInit, OnDestroy {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imgBaseUrl: string = environment.assetsImagesBaseUrl;
  externalTeamMembers = [];
  currentUrl = 'summary';
  meetingID!: string | null;
  rtcID?: string;
  meeting?: IMeeting | BookedExternalMeeting;
  members$ = new BehaviorSubject<TeamMemberModel[]>([]);
  members: TeamMemberModel[] = [];
  currentUser?: UserModel | null = null;
  unsubscribe$ = new Subject<void>();
  notes = new BehaviorSubject<MeetingNoteContainer[]>([]);
  notes$ = this.notes.asObservable();
  noteCount = 0;
  skillMatch = new BehaviorSubject<MeetingEfficiencyResponse | null>(null);
  skillMatch$ = this.skillMatch.asObservable();
  meetingAttendance = new BehaviorSubject<MeetingAttendanceResponse | null>(
    null
  );
  meetingAttendance$ = this.meetingAttendance.asObservable();
  meetingPunctuality = new BehaviorSubject<MeetingPunctualityResponse | null>(
    null
  );
  meetingPunctuality$ = this.meetingPunctuality.asObservable();
  efficiencyScore = new BehaviorSubject<number>(0);
  efficiencyScore$ = this.efficiencyScore.asObservable();
  meetingEffectiveness =
    new BehaviorSubject<MeetingEffectivenessResponse | null>(null);
  meetingEffectiveness$ = this.meetingEffectiveness.asObservable();
  meetingEngagement = new BehaviorSubject<MeetingEngagementResponse | null>(
    null
  );
  meetingEngagement$ = this.meetingEngagement.asObservable();
  public globalPerformance$ = new BehaviorSubject<
    Record<string, MeetingMetricResponse>
  >({});
  public industryPerformance$ = new BehaviorSubject<
    Record<string, MeetingMetricResponse>
  >({});
  public companyPerformance$ = new BehaviorSubject<
    Record<string, MeetingMetricResponse>
  >({});

  constructor(
    private location: Location,
    private router: Router,
    private route: ActivatedRoute,
    private meetingService: MeetingService,
    private store: Store,
    private readonly transcriptService: TranscriptService,
    private readonly aiService: AiService
  ) {
    if (this.router.url.includes('analytics')) {
      this.currentUrl = 'analytics';
    }
  }

  ngOnInit(): void {
    this.store
      .select(selectCurrentUser)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((user) => {
        this.currentUser = user;
      });

    this.meetingID = this.route.snapshot.paramMap.get('id');
    this.getMeeting();
    this.getMeetingMetricsByCompany();
    this.getMeetingMetricsByIndustry();
    this.getMeetingMetricsByGlobal();

    if (this.meetingID) {
      this.store
        .select(MeetingStore.selectMeetingById(this.meetingID))
        .subscribe((meeting) => {
          this.meeting = meeting;
          this.setRTCID();
          this.setMembers();
        });
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  getMeetingPunctuality() {
    if (!this.rtcID || !this.currentUser) return;

    this.aiService
      .getMeetingPunctuality({
        meeting_id: this.rtcID,
        subdomain: this.currentUser.userCompany.tenant.Subdomain,
      })
      .subscribe({
        next: (response) => {
          this.meetingPunctuality.next(response);
        },
        error: () => {},
      });
  }

  getMeetingAttendance() {
    if (!this.rtcID || !this.currentUser) return;

    this.aiService
      .getMeetingAttendance({
        meeting_id: this.rtcID,
        subdomain: this.currentUser.userCompany.tenant.Subdomain,
      })
      .subscribe({
        next: (response) => {
          this.meetingAttendance.next(response);
        },
        error: () => {},
      });
  }

  getMeetingEngagement() {
    if (!this.rtcID || !this.currentUser) return;

    this.aiService
      .getMeetingEngagement({
        meeting_id: this.rtcID,
      })
      .subscribe({
        next: (response) => {
          this.meetingEngagement.next(response);
        },
        error: () => {},
      });
  }

  getMeetingEffectiveness() {
    if (!this.rtcID || !this.currentUser) return;

    this.aiService
      .getMeetingEffectiveness({
        meeting_id: this.rtcID,
      })
      .subscribe({
        next: (response) => {
          this.meetingEffectiveness.next(response);
        },
        error: () => {},
      });
  }

  getOverallEfficiency() {
    if (!this.rtcID) return;
    const payload = {
      meeting_id: this.rtcID,
    };

    this.aiService.getOverallMeetingEfficiency(payload).subscribe({
      next: (response) => {
        this.efficiencyScore.next(response.efficiency_score || 0);
      },
      error: (err: HttpErrorResponse) => {},
    });
  }

  getMeetingMetricsByIndustry() {
    this.aiService.getMeetingMetricsByIndustry().subscribe({
      next: (response) => {
        this.industryPerformance$.next(response);
      },
      error: (err: HttpErrorResponse) => {},
    });
  }

  getMeetingMetricsByCompany() {
    this.aiService.getMeetingMetricsByCompany().subscribe({
      next: (response) => {
        this.companyPerformance$.next(response);
      },
      error: (err: HttpErrorResponse) => {},
    });
  }

  getMeetingMetricsByGlobal() {
    this.aiService.getMeetingMetricsByGlobal().subscribe({
      next: (response) => {
        this.globalPerformance$.next(response);
      },
      error: (err: HttpErrorResponse) => {},
    });
  }

  getMeeting() {
    if (!this.meetingID) return;
    this.meetingService.getMeetingById(this.meetingID).subscribe({
      next: (meeting) => {
        this.store.dispatch(MeetingStore.addMeeting({ meeting }));
        this.fetchAIMeetingNotes();
        this.fetchPersonalNotes();
        this.fetchActionItems();
        this.getMeetingPunctuality();
        this.getMeetingAttendance();
        this.getMeetingEffectiveness();
        this.getMeetingEngagement();
        this.getOverallEfficiency();
      },
      error: (err) => {},
    });
  }

  getEfficiency() {
    if (!this.rtcID) return;
    const payload = {
      meeting_id: this.rtcID,
      added_participants: this.members.map((member) => member.Id),
    };

    this.aiService
      .getPostMeetingEfficiency(payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          if (response.success) {
            this.skillMatch.next(response);
          }
        },
        error: (err: HttpErrorResponse) => {},
      });
  }

  fetchPersonalNotes() {
    if (!this.rtcID || !this.currentUser) return;

    this.meetingService
      .getMeetingNotes({
        rtcMeetingId: this.rtcID!,
        userId: this.currentUser.Id,
      })
      .subscribe({
        next: (response) => {
          if (Array.isArray(response.Data)) {
            const notes = this.notes.value;
            notes.push(
              ...response.Data.map((d) => ({
                MeetingNote: d,
                createdAt: d.CreatedAt,
              }))
            );
            notes.sort(
              (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime()
            );
            this.notes.next(notes);
          }
        },
        error: (err) => {},
      });
  }

  fetchActionItems() {
    if (!this.rtcID) return;
    this.transcriptService.fetchMeetingActionItems(this.rtcID).subscribe({
      next: (response) => {
        console.log(response);
      },
      error: (err) => {},
    });
  }

  goBack() {
    this.location.back();
  }

  goto(url: string) {
    const modifiedUrl = this.router.url.replace(this.currentUrl, url);
    this.currentUrl = url;
    this.router.navigateByUrl(modifiedUrl);
  }

  isExternalMeeting(
    meeting: IMeeting | BookedExternalMeeting
  ): meeting is BookedExternalMeeting {
    if (!this.meeting) return false;
    return 'ExternalMeetingId' in this.meeting;
  }

  setMembers(): void {
    if (!this.meeting) return;

    let members: TeamMemberModel[] = [];
    if (this.isExternalMeeting(this.meeting)) {
      members =
        this.currentUser && this.currentUser.userProfile
          ? [this.currentUser?.userProfile as any, this.externalOrganizer]
          : [];
      if (this.meeting.GuestEmails) {
        const guests: string = this.meeting.GuestEmails as any;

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
      members.push(...this.meeting.InternalMembers);
    } else {
      members = [
        ...((this.meeting.Members as any) ?? []),
        ...(this.meeting.MeetingOwner ? [this.meeting.MeetingOwner] : []),
      ];
    }
    this.members.splice(0, this.members.length, ...members);
    this.getEfficiency();
  }

  get externalOrganizer() {
    const user: TeamMemberModel = {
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

    if (this.meeting && this.isExternalMeeting(this.meeting)) {
      user.FirstName = this.meeting.FullName;
      user.Email = this.meeting.Email;
      user.PhoneNumber = this.meeting.Location;
    }

    return user;
  }

  get meetingName() {
    if (!this.meeting) return '';
    return this.isExternalMeeting(this.meeting)
      ? this.meeting.ExternalMeeting.MeetingName
      : this.meeting.Name;
  }

  get memberCount() {
    return this.members.length;
  }

  setRTCID() {
    if (this.meeting && !this.isExternalMeeting(this.meeting)) {
      this.rtcID = this.meeting.MeetingId;
    }
  }

  fetchAIMeetingNotes(page = 1) {
    if (!this.rtcID) return;
    this.transcriptService.fetchMeetingNotes(this.rtcID, page).subscribe({
      next: (response) => {
        const notes = this.notes.value;
        notes.push(
          ...response.items.map((d) => ({
            AINote: d,
            createdAt: d.created_at,
          }))
        );
        notes.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        this.notes.next(notes);
        this.noteCount = response.count;
      },
      error: (err) => {},
    });
  }

  onRouteActivated(component: SummaryComponent | AnalyticsComponent) {
    if (component instanceof SummaryComponent) {
      component.notes$ = this.notes$;
      component.meetingId = this.meetingID;
    } else if (component instanceof AnalyticsComponent) {
      component.skillMatch$ = this.skillMatch$;
      component.members = this.members;
      component.meetingAttendance$ = this.meetingAttendance$;
      component.meetingPunctuality$ = this.meetingPunctuality$;
      component.efficiencyScore$ = this.efficiencyScore$;
      component.meetingEffectiveness$ = this.meetingEffectiveness$;
      component.meetingEngagement$ = this.meetingEngagement$;
      component.companyPerformance$ = this.companyPerformance$.asObservable();
      component.globalPerformance$ = this.globalPerformance$.asObservable();
      component.industryPerformance$ = this.industryPerformance$.asObservable();
    } else {
    }
  }
}
