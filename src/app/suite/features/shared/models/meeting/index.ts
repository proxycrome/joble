import { DAYS_OF_WEEK } from 'angular-calendar';
import { IMeeting, SubsequentMeetingDate } from '../project/meeting.model';
import { AIMeetingNote } from '../transcript';

export interface WelcomePurpose {
  welcome_and_purpose: string;
}

export interface PreviousActionAssignment {
  item: string;
  deadline: string;
  speaker_id: string[];
}

export interface KeyPoint {
  bullet_points: string[];
  meeting_key_point: string;
}

export interface PreviousReport {
  meeting_summary: string;
  meeting_conclusion: string;
  meeting_key_points: KeyPoint[];
  action_items_assignments: PreviousActionAssignment[];
}

export interface NextStepItem {
  speaker_id: string;
  time: number;
  step: string;
  expanded?: boolean;
}

export interface N_Step {
  topic: string;
  topic_time_interval: string;
  steps: NextStepItem[];
  expanded?: boolean;
}

export interface NextStep {
  next_steps: N_Step[];
}

export interface SummaryItem {
  speaker_id: string;
  time: number;
  summary: string;
}

export interface SummaryData {
  topic: string;
  topic_time_interval: string;
  summaries: SummaryItem[];
}

export interface Summary {
  summary: SummaryData[];
}

export interface DiscussionItem {
  speaker_id: string;
  time: number;
  discussion: string;
}

export interface D_and_D {
  topic: string;
  topic_time_interval: string;
  discussions: DiscussionItem[];
  d_and_d_expanded: boolean;
}

export interface DiscussionDecision {
  discussions_and_decisions: D_and_D[];
}

export interface ActionItem {
  speaker_id: string;
  time: number;
  item: string;
}

export interface A_and_U {
  topic: string;
  topic_time_interval: string;
  action_items: ActionItem[];
  a_and_u_expanded: boolean;
}

export interface ActionUpdate {
  action_items_update: A_and_U[];
}

export interface AssignedTo {
  member_id: string;
  time: number;
}

export interface Subtopic {
  assigned_to: AssignedTo;
  subtopic: string;
}

export interface R_and_U {
  topic: string;
  topic_time_interval: string;
  subtopics: Subtopic[];
  r_and_u_expanded?: boolean;
}

export interface Report_Update {
  reports_and_update: R_and_U[];
}

export interface AssignmentActionItem {
  item?: string;
  speaker_id?: string[];
  time?: number;
  time_interval?: string;
}

export interface AssignmentAction {
  action_items_assignments: AssignmentActionItem[];
}

export interface Profile {
  FirstName: string;
  LastName: string;
  Email: string;
  Key?: string;
  Id?: string;
  ProfilePictureUrl?: string;
  IsOwner?: boolean;
  auth_user_id?: string;
}

export enum AgendaRunnerProcess {
  Start,
  Welcome,
  ReportAndUpdate,
  ActionItems,
  DiscusionAndDecisions,
  ActionItemsAssignment,
  Summary,
  NextSteps,
  QAClosing,
}

export enum AgendaRunnerStatus {
  Stopped,
  Running,
  Completed,
}

export interface AgendaRunnerState {
  activeProcess: AgendaRunnerProcess | null;
  request?: AgendaGenerationRequest;
  agenda?: Agenda;
  status: AgendaRunnerStatus;
  rtcMeetingID?: string;
}

export interface AgendaActions {
  action_items_assignments?: AssignmentAction;
  action_items_assignments_duration?: number;
  action_items_update?: ActionUpdate;
  action_items_update_duration?: number;
  discussions_and_decisions?: DiscussionDecision;
  discussions_and_decisions_duration?: number;
  next_steps?: NextStep;
  next_steps_duration?: number;
  qa_closing?: any;
  qa_closing_duration?: number;
  reports_and_update?: Report_Update;
  reports_and_update_duration?: number;
  summary?: Summary;
  summary_duration?: number;
  welcome_and_purpose?: WelcomePurpose;
  welcome_and_purpose_duration?: number;
}

export interface AgendaInterval {
  action_items_assignments_interval: string;
  action_items_update_interval: string;
  discussions_and_decisions_interval: string;
  next_steps_interval: string;
  qa_closing_interval: string;
  reports_and_update_interval: string;
  summary_interval: string;
  welcome_and_purpose_interval: string;
}

export interface Agenda {
  agenda_intervals?: AgendaInterval;
  attendeesObject?: Record<string, Profile>;
  attendees?: Profile[];
  created?: string;
  data?: AgendaActions;
  last_updated?: string;
  meeting_id?: string;
  meeting_link?: string;
  meeting_location?: string;
  meeting_start_datetime?: string;
  meeting_title?: string;
  owner?: Profile;
}

export interface AgendaGenerationRequest {
  temporary_meeting_id: string;
  subdomain: string;
  meeting_duration: number;
  meeting_title: string;
  meeting_location: string;
  meeting_link: string;
  meeting_owner_id: string;
  meeting_start_datetime: string | Date;
  member_ids: string[];
}

export interface AgendaResponse {
  agenda_intervals?: AgendaInterval;
  attendees?: { MeetingOwner: Profile; [x: string]: Profile };
  attendeesObject?: Record<string, Profile>;
  created?: string;
  data?: AgendaActions;
  last_updated?: string;
  meeting_id?: string;
  meeting_link?: string;
  meeting_location?: string;
  meeting_start_datetime?: string;
  meeting_title?: string;
  success: boolean;
}

export interface MeetingNote {
  Id: string;
  MeetingId: string;
  SubsequentMeetingId?: string;
  UserId: string;
  Notes: string;
  Meeting: IMeeting;
  SubsequentMeeting?: SubsequentMeetingDate;
  CreatedAt: string;
  UpdatedAt: string;
  IsDeleted: boolean;
}

export interface MeetingNoteContainer {
  AINote?: AIMeetingNote;
  MeetingNote?: MeetingNote;
  createdAt: string;
}

export interface MeetingNoteEmailRequest {
  MeetingId: string;
  MeetingNotes: string;
  Emails: string[];
}

export interface PersonalScheduleDTO {
  Day: string;
  ScheduleName: string;
  Available: boolean;
  StartTime: string;
  EndTime: string;
  TimeZone: string;
  UserId: string;
  AvailableForMeetingsEmergencyHours?: boolean;
  AvailableForSprintsEmergencyHours?: boolean;
  AvailableForTasksEmergencyHours?: boolean;
  CreatedAt?: string;
  Date?: string;
  ExtMeetId?: string;
  Id?: string;
  IsDeleted?: boolean;
  ScheduleIsPublic?: boolean;
  SelectedTimeSlots?: any;
  TeamMatesCanSee?: boolean;
  TimeBreakDown?: any;
  UpdatedAt?: string;
  User?: any;
  MeetingId?: string;
}

export interface UserSkill {
  UserId: string;
  Skills: string[];
}
export interface SkillSuggestion {
  MeetingId: string;
  UserSkills: UserSkill[];
}
