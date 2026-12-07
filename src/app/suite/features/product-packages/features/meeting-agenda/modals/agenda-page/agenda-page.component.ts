import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
import { PersistUserService } from 'src/app/suite/features/shared/services/persist-user.service';
import { environment } from 'src/environments/environments';
import { ToastrService } from 'ngx-toastr';
import { HttpHeaders } from '@angular/common/http';
import { AgendaService } from 'src/app/suite/features/shared/services/agenda.service';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import {
  ActionItem,
  ActionUpdate,
  AgendaRunnerProcess,
  AssignmentActionItem,
  DiscussionDecision,
  DiscussionItem,
  NextStep,
  NextStepItem,
  PreviousReport,
  Profile,
  Report_Update,
  Subtopic,
  Summary,
  SummaryItem,
  WelcomePurpose,
} from 'src/app/suite/features/shared/models/meeting';
import { AGRNDA_ICONS as AGENDA_ICONS } from '../data/icons';

interface Position {
  top?: string | number;
  bottom?: string | number;
  right?: string | number;
  left?: string | number;
}

interface BorderPosition {
  topRight?: string | number;
  topLeft?: string | number;
  bottomRight?: string | number;
  bottomLeft?: string | number;
}

@Component({
  selector: 'app-agenda-page',
  templateUrl: './agenda-page.component.html',
  styleUrls: ['./agenda-page.component.scss'],
})
export class AgendaPageComponent implements OnInit, OnChanges, OnDestroy {
  @Output() reload = new EventEmitter();
  @Output() generatedPreAgenda = new EventEmitter();

  @Input() meetingId: any;
  @Input() tenant: any;
  @Input() pre_agenda_data: any;

  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly imgBaseUrl: string = environment.assetsImagesBaseUrl;
  private unsubscribe$: Subject<void> = new Subject();
  @Input() meeting_title?: string;
  @Input() meeting_start_datetime?: string;
  @Input() attendees: Profile[] = [];
  @Input() attendees_object?: Record<string, Profile>;
  @Input() meeting_location?: string;
  @Input() meeting_link?: string;
  @Input() welcome_and_purpose?: WelcomePurpose;
  @Input() welcome_and_purpose_duration?: string;
  @Input() reports_and_update?: Report_Update;
  @Input() reports_and_update_duration?: string;
  @Input() action_items_update?: ActionUpdate;
  @Input() action_items_update_duration?: string;
  @Input() discussions_and_decisions?: DiscussionDecision;
  @Input() discussions_and_decisions_duration?: string;
  @Input() action_items_assignments?: any;
  @Input() action_items_assignments_duration?: string;
  @Input() summary_data!: Summary;
  @Input() summary_duration: any;
  @Input() next_steps?: NextStep;
  @Input() next_steps_duration: any;
  @Input() qa_closing: any;
  @Input() qa_closing_duration: any;
  @Input() previousAgenda!: PreviousReport;
  @Input() previousAgendaAttendeesObject: any;
  @Input() previousAgendaAttendees: any;
  @Input() no_wrapper: any = false;
  items_assignments_loader!: boolean;
  welcome_and_purpose_loader!: boolean;
  reports_and_update_loader!: boolean;
  action_items_update_loader!: boolean;
  summary_loader!: boolean;
  next_steps_loader!: boolean;
  discussions_and_decisions_loader!: boolean;
  qa_closing_loader!: boolean;
  owner?: Profile;
  processing = false;
  activeProcess?: AgendaRunnerProcess | null;
  AgendaRunnerProcess = AgendaRunnerProcess;
  public ICONS = AGENDA_ICONS;
  public FONTS = {
    inter: ``, //`'Inter', sans-serif`,
  };
  public GREY_CARD = `border-radius: 16px;padding: 20px;background: #fafafc; position: relative;`;
  public CARD_TAG = `border-radius: 8px;background: linear-gradient(180deg, #07c0ea 0%, #4a96fc 100%);color: #fff;font-size: 16px;font-weight: 700;line-height: 103.7%;display: inline-block;padding: 8px 16px;`;
  public FLEX = 'display: flex;' as const;
  public WRAP = 'flex: wrap;' as const;
  public CONTENT_BETWEEN = 'justify-content: space-between;' as const;
  public CONTENT_CENTER = 'justify-content: center;' as const;
  public ITEMS_CENTER = 'align-items: center;' as const;
  public MARGIN_0 = 'margin: 0;' as const;
  public MARGIN_X = 'margin: 0 auto' as const;
  public BODY_TEXT =
    `font-weight: 300;font-size: 14px;line-height: 1.5; margin: 0px;` as const;
  public GAP = (gap: number) => `gap: ${gap}px;`;
  public MARGIN = (margin: number, { top, bottom, right, left }: Position) =>
    `margin: ${top ?? margin}px ${right ?? margin}px ${bottom ?? margin}px ${
      left ?? margin
    }px;`;
  public PADDING = (
    padding: number,
    { top, bottom, right, left }: Position = {}
  ) =>
    `padding: ${top ?? padding}px ${right ?? padding}px ${
      bottom ?? padding
    }px ${left ?? padding}px;`;
  public RADIUS = (
    radius: string | number,
    { topRight, topLeft, bottomLeft, bottomRight }: BorderPosition = {}
  ) => {
    const unit = typeof radius === 'string' ? '' : 'px';
    return `border-top-right-radius: ${
      (topRight ?? radius) + unit
    }; border-top-left-radius: ${
      (topLeft ?? radius) + unit
    }; border-bottom-right-radius: ${
      (bottomRight ?? radius) + unit
    }; border-bottom-left-radius: ${(bottomLeft ?? radius) + unit};`;
  };
  public MIN_HEIGHT = (height: number) => `min-height: ${height}px;`;

  public ATTENDEE_BADGE =
    `border-radius: 30px;border: 1px solid #e0e3e6;background: #fff; display: inline-table; vertical-align: middle; padding: 2px 12px 2px 6px;font-size: 10px; margin-right: 10px;` as const;
  public HOST_TAG =
    `border-radius: 4px;background: #fff8e5;height: 15px;padding: 2px 4px;color: #f80;font-weight: 500;line-height: normal;display: flex;align-items: center;justify-content: center;` as const;
  public TEXT_WRAP =
    `text-overflow: ellipsis; whitespace: nowrap; word-break: break-word;` as const;
  public PANEL = `background: #f2f9ff;border-radius: 16px;box-shadow: none;margin-bottom: 2rem; display: flex; flex-direction: column`;
  public PANEL_HEADER = `background: #f2f9ff;font-size: 22px;font-weight: 700;
  line-height: 103.7%;display: table;flex-wrap: wrap;align-items: center;justify-content: space-between;border-radius: 16px;padding: 5px 10px; width: 100%; box-sizing: border-box;` as const;
  public PANEL_HEADER_TITLE = `color: #4a96fc;` as const;
  public PANEL_HEADER_DESC =
    `flex-grow: 0;border-radius: 5.565px;background: #fff;display: table-cell;padding: 11.13px;color: #3e7bfa;font-size: 14px;font-weight: 500;line-height: normal;min-width: fit-content; width: 20px; margin-left: auto` as const;
  public PANEL_ARROW =
    `display: inline-flex;padding: 5px;justify-content: center;align-items: center;gap: 8px;
    border-radius: 50%;border: 1px solid #c3d4e9;background: #fff;width: 30px;height: 30px;transition: all 200ms; box-sizing: border-box` as const;
  public ACCORDION_CONTENT = `color: #555770;` as const;
  public ACCORDION_CONTENT_BODY =
    `border-radius: 16px;background: #fff;color: #555770;padding: 20px` as const;
  public ACCORDION_CONTENT_TIME =
    `color: #333;font-size: 14px;font-weight: 600;line-height: 103.7%;margin: 0; padding: 0;` as const;
  public COLOR_DARK = `color: #2a2e32;` as const;
  public OUTLINE_TAG =
    `border-radius: 8px;border: 1px solid #ac5dd9;color: #ac5dd9;font-size: 14px;font-style: normal;font-weight: 700;line-height: 24px; padding: 8px 16px;display: inline-flex;` as const;
  public BG_GREY = `background: #fafafc;` as const;
  public BG_WHITE = `background: #ffffff;` as const;
  public ACTION_TABLE_HEADER = `display: table-row; color: #555770;`;
  public TABLE_HEADER = `display: grid;grid-template-columns: 3fr 30% 20%;gap: 0px 10px;`;
  public TABLE_HEADER_CONTENT = `font-size: 14px;font-weight: 600;line-height: 103.7%;border-radius: 8px;padding: 14px;`;
  public INNER_PANEL = `background: #fafafc;box-shadow: none;margin-bottom: 0.4rem;width: 100%`;
  public INNER_PANEL_TITLE = `font-size: 14px;font-weight: 600;padding: 0px 10px;
   border-radius: 8px;color: #555770;margin-right: 0;`;
  public TITLE_PADDED = `padding: 0px 10px;font-size: 12px;`;
  public TIMELINE_CONTAINER = `position: relative;gap: 2.5rem;`;
  public TIMELINE_TABLE_CONTENT = `margin-top: 10px;`;
  public TIMELINE_TABLE_ROW = `gap: 30px;`;
  public TIMELINE_VR = `inline-size: 0;border-left: 1px solid #e6e6e6;block-size: 100%;position: absolute;
    inset-block-start: 0;inset-inline-start: 0;width: 17px;border-bottom-left-radius: 12px;border-bottom: 1px solid #e6e6e6;height: 90%;`;
  public TIMELINE_SECTION = `display: grid;gap: 0.7rem;`;
  public TIMELINE_GROUPS = `padding-inline-start: 1rem`;
  public TIMELINE_GROUP = `position: relative;isolation: isolate;`;
  public TIMELINE_TABLE_DATA = `${
    this.BG_WHITE + this.PADDING(10) + this.RADIUS(8)
  }`;
  public ATTENDEE_PANE = this.FLEX + this.WRAP + this.GAP(16);
  public TITLE_PANE =
    this.TITLE_PADDED +
    this.BG_WHITE +
    this.MIN_HEIGHT(40) +
    this.GAP(10) +
    this.RADIUS(8);
  public ACCORDION_WRAPPER =
    this.BG_GREY + this.PADDING(20, { left: 10, right: 10 });
  public TABLE_CONTENT = `margin-top: 20px;` as const;
  public TABLE_ROW =
    `display: grid;grid-template-columns: 3fr 30% 20%;gap: 10px;` as const;
  public TABLE_DATA = `${
    this.BG_WHITE + this.PADDING(10) + this.RADIUS(8)
  }display: flex;align-items: center;width: 100%;`;
  public HEADER_CONTENT = ``;
  public HEADER_TITLE = ``;

  constructor(
    private persist$: PersistUserService,
    private meetingService: MeetingService,
    private toastr: ToastrService,
    private agendaService: AgendaService
  ) {}

  ngOnInit(): void {
    this.agendaService.agendaRunnerState
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((state) => {
        this.activeProcess = state.activeProcess;
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    console.log(changes);
    this.setOwner();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  joinMeeting() {
    this.persist$.updateMeetingUser({ link: this.meeting_link });
  }

  getProfile(id: any) {
    const attendees = this.attendees_object ?? {};
    return attendees[id] as Profile;
  }

  setOwner() {
    this.owner = this.attendees?.find((e: any) => e.IsOwner);
  }

  getPreviousProfile(id: any) {
    return this.previousAgendaAttendeesObject[id] as Profile;
  }

  getPreviousOwner() {
    const owner = this.previousAgendaAttendees?.find((e: any) => e.IsOwner);
    return owner as Profile;
  }

  genWelcome() {
    this.welcome_and_purpose_loader = true;
    this.processing = true;

    this.meetingService
      .getAIData(
        `/calendar/meeting-agenda/welcome_and_purpose?meeting_id=${this.meetingId}&subdomain=${this.tenant}`
      )
      .subscribe({
        next: (reports: any) => {
          if (!reports.success) {
            this.toastr.error(reports.message);
            this.welcome_and_purpose_loader = false;
            return;
          }
          this.welcome_and_purpose_loader = false;
          this.reload.emit();
          this.genReports_and_update();
        },
        error: (err: any) => {
          this.processing = false;
          this.welcome_and_purpose_loader = false;
          this.toastr.error(httpErrorMessage(err));
        },
      });
  }

  genReports_and_update() {
    this.reports_and_update_loader = true;
    this.meetingService
      .getAIData(
        `/calendar/meeting-agenda/reports_and_update?meeting_id=${this.meetingId}&subdomain=${this.tenant}`
      )
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (reports: any) => {
          if (!reports.success) {
            this.toastr.error(reports.message);
            this.reports_and_update_loader = false;
            return;
          }
          this.reports_and_update_loader = false;
          this.reload.emit();
          this.genAction_items_update();
        },
        error: (err: any) => {
          this.processing = false;
          this.reports_and_update_loader = false;
          this.toastr.error(httpErrorMessage(err));
        },
      });
  }

  genAction_items_update() {
    this.action_items_update_loader = true;
    this.meetingService
      .getAIData(
        `/calendar/meeting-agenda/action_items_update?meeting_id=${this.meetingId}&subdomain=${this.tenant}`
      )
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (reports: any) => {
          if (!reports.success) {
            this.toastr.error(reports.message);
            this.action_items_update_loader = false;
            return;
          }
          this.action_items_update_loader = false;
          this.reload.emit();
          this.genDiscussions_and_decisions();
        },
        error: (err: any) => {
          this.processing = false;
          this.action_items_update_loader = false;
          this.toastr.error(httpErrorMessage(err));
        },
      });
  }

  genDiscussions_and_decisions() {
    this.discussions_and_decisions_loader = true;
    this.meetingService
      .getAIData(
        `/calendar/meeting-agenda/discussions_and_decisions?meeting_id=${this.meetingId}&subdomain=${this.tenant}`
      )
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (reports: any) => {
          if (!reports.success) {
            this.toastr.error(reports.message);
            this.discussions_and_decisions_loader = false;
            return;
          }
          this.discussions_and_decisions_loader = false;
          this.reload.emit();
          this.genAction_items_assignments();
        },
        error: (err: any) => {
          this.processing = false;
          this.discussions_and_decisions_loader = false;
          this.toastr.error(httpErrorMessage(err));
        },
      });
  }

  genAction_items_assignments() {
    this.items_assignments_loader = true;
    this.meetingService
      .getAIData(
        `/calendar/meeting-agenda/action_items_assignments?meeting_id=${this.meetingId}&subdomain=${this.tenant}`
      )
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (reports: any) => {
          if (!reports.success) {
            this.toastr.error(reports.message);
            this.items_assignments_loader = false;
            return;
          }
          this.items_assignments_loader = false;
          this.reload.emit();
          this.genSummary();
        },
        error: (err: any) => {
          this.items_assignments_loader = false;
          this.processing = false;
          this.toastr.error(httpErrorMessage(err));
        },
      });
  }

  genSummary() {
    this.summary_loader = true;
    this.meetingService
      .getAIData(
        `/calendar/meeting-agenda/summary?meeting_id=${this.meetingId}&subdomain=${this.tenant}`
      )
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (reports: any) => {
          if (!reports.success) {
            this.toastr.error(reports.message);
            this.summary_loader = false;
            return;
          }
          this.summary_loader = false;
          this.reload.emit();
          this.genNext_steps();
        },
        error: (err: any) => {
          this.summary_loader = false;
          this.processing = false;
          this.toastr.error(httpErrorMessage(err));
        },
      });
  }

  genNext_steps() {
    this.next_steps_loader = true;
    this.meetingService
      .getAIData(
        `/calendar/meeting-agenda/next_steps?meeting_id=${this.meetingId}&subdomain=${this.tenant}`
      )
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (reports: any) => {
          if (!reports.success) {
            this.next_steps_loader = false;
            this.toastr.error(reports.message);
            return;
          }
          this.next_steps_loader = false;
          this.reload.emit();
          this.genQa_closing();
        },
        error: (err: any) => {
          this.next_steps_loader = false;
          this.processing = false;
          this.toastr.error(httpErrorMessage(err));
        },
      });
  }

  genQa_closing() {
    this.qa_closing_loader = true;
    this.meetingService
      .getAIData(
        `/calendar/meeting-agenda/qa_closing?meeting_id=${this.meetingId}&subdomain=${this.tenant}`
      )
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (reports: any) => {
          this.processing = false;
          if (!reports.success) {
            this.qa_closing_loader = false;
            this.toastr.error(reports.message);
            return;
          }
          this.qa_closing_loader = false;
          this.reload.emit();
        },
        error: (err: any) => {
          this.qa_closing_loader = false;
          this.processing = false;
          this.toastr.error(httpErrorMessage(err));
        },
      });
  }

  generateAgenda(param: string) {
    const headers = new HttpHeaders({
      section: param,
    });

    return this.meetingService.createPreAgenda(
      `/calendar/meeting-creation-agenda?section=${param}`,
      this.pre_agenda_data,
      { headers }
    );
  }

  getProfiles(
    items:
      | ActionItem[]
      | NextStepItem[]
      | DiscussionItem[]
      | Subtopic[]
      | SummaryItem[]
      | AssignmentActionItem[]
  ) {
    const profiles: any[] = [];
    items = Array.isArray(items) ? items : [];

    for (const item of items) {
      const speaker_id =
        'assigned_to' in item ? item.assigned_to?.member_id : item.speaker_id;
      if (speaker_id) {
        const profile = this.getProfile(speaker_id);
        if (profile) profiles.push(profile);
      }
    }
    return profiles;
  }
}
