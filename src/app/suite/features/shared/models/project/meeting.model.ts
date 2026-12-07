import * as moment from 'moment';
import { FormBuilderTypes } from '../form';
import { TeamMemberModel } from '../team/team-member.model';
import { PersonalScheduleDTO } from '../meeting';

export interface IMeetingFrequency {
  id: string;
  title: string;
}

export interface Response {
  Accepted: number;
  Rejected: number;
  Pending: number;
}

enum ProposedNewDateStatus {
  Pending = 1,
  Accepted = 2,
  Rejected = 3,
}

export interface ProposedDateDetail {
  AcceptedOn?: string;
  Id: string;
  MeetingId: string;
  NewProposedEndDateAndTime: string;
  NewProposedStartDateAndTime: string;
  ProposedByEmail: string;
  PropsedOn: string;
  Reason: string;
  Status: ProposedNewDateStatus;
}

export interface IMeeting {
  CreatedBy: string;
  Id: string;
  Name: string;
  StartDate: string;
  EndTime: string;
  MeetingId: string;
  EndDate: string;
  Location: string;
  MeetLength: number;
  MeetingDuration: string;
  MakeSchdulePrivate: boolean;
  NotifyMe: string;
  MeetingResponse?: Response;
  ScheduleType: string;
  Frequency: string;
  MeetLink?: string;
  CustomFrequency?: any;
  MeetingLink?: string;
  Members?: ITeamMember[];
  NotifyMeInMinutes?: number;
  MeetingOwner?: ITeamMember;
  Profile?: string;
  Color?: string;
  LightColor?: string;
  Attachment?: string;
  AttachmentUrls?: string[];
  SubsequentMeetingDates?: SubsequentMeetingDate[];
  fID?: string;
  ExternalMembers?: string[];
  ProposedDateDetail?: ProposedDateDetail;
}

export interface IExternalMeeting {
  MeetingName: string;
  Location: string;
  Description: string;
  PersonalSchedule: any | null;
  CanBookStartDate?: Date;
  CanBookEndDate?: Date;
  ExternalMeetingTypePlan?: string;
  ExternalMeetingType: string;
  MeetingDuration: number;
  Price?: number;
  Currency?: string;
  EmailComfirmation?: boolean;
  EmailRemindersBefore?: boolean;
  EmailFollowUpAfter?: boolean;
  CancellationPolicy?: boolean;
  ComfirmationPageOptions?: string;
  SiteUrl?: string;
  PushMeetingToWebsite?: boolean;
  ExternalMeetingQuestionSetting?: ExternalMeetingQuestions;
  UserId: string;
  InternalNote?: string;
  InvitedGuestEmails?: string[];
  MeetingFrequency?: string;
  MeetingStartDateRange: Date;
  MeetingEndDateRange: Date;
  MeetingOwnerId?: string;
  OtherMeetingHostsIds?: string[];
  CanBeChosenBasedOnAvailability?: boolean;
  TeamMembersIds?: string[];
  MakeMeetingPrivate?: boolean;
  MaxInvitePerMeeting?: number;
  MeetingId?: string;
  MeetingLink?: string;
  ExternalMeetingQuestion?: ExternalMeetingQuestion;
  CustomQuestion?: CustomQuestion[];
  CreatedBy?: string;
  PersonalScheduleDtos?: PersonalScheduleDTO[];
  MeetingBuffer: number;
  AvoidConflicts: boolean;
  MaxNoOfBookingsPerSlot: number;
  ExternalMeetingTimeBreakDowns?: TimeBreakdown[];
  IsLocked?: boolean;
  Id?: string;
}

export interface ExternalMeetingQuestion {
  AddGuests: boolean;
  AdditionalInfo: boolean;
  AdditionalInfoRequired: boolean;
  AskEmail: boolean;
  AskFullName: boolean;
  AskLocation: boolean;
  CustomQuestion: boolean;
  CustomQuestionRequired: boolean;
  EmailRequired: boolean;
  FullNameRequired: boolean;
  LocationRequired: boolean;
}

export interface CustomQuestion {
  Id: string;
  QuestionType: FormBuilderTypes;
  Question: string;
  Options: string;
  ExternalMeetingId: string;
}

export interface ExternalMeetingQuestions {
  AskFullName: boolean;
  FullNameRequired: boolean;
  AskEmail: boolean;
  EmailRequired: boolean;
  AskLocation: boolean;
  LocationRequired: boolean;
  AddGuests: boolean;
  AdditionalInfo: boolean;
  AdditionalInfoRequired: boolean;
  CustomQuestionDtos?: any;
  CustomQuestionRequired?: boolean;
}

type MeetingNotificationTimeType = number;
export interface IMeetingNotificationTime {
  value: MeetingNotificationTimeType;
  title: string;
}

export interface IMeetingNotificationPrompt {
  id: string;
  value: string;
}

export type MeetingTimeFilterType = number;
export interface IMeetingTimeFilter {
  value: MeetingTimeFilterType;
  description: string;
  title: string;
}

export interface ITeamMembersFilter {
  id: string;
  icon: string;
  title: string;
}

export class IMeetingQueryParam {
  startDate?: string | Date;
  endDate?: string | Date;
  dailyDate?: string | Date;

  constructor(
    startDate = moment().startOf('year').toDate().toISOString(),
    endDate = moment().endOf('year').toDate().toISOString(),
    dailyDate = moment().toDate()
  ) {
    this.startDate = '';
    this.endDate = '';
    this.dailyDate = '';
  }
}

export interface ITeamMember {
  Id: string;
  FirstName: string;
  LastName: string;
  Email: string;
  CompanyEmail?: string;
  Username?: string;
  IpAddress?: string;
  IsIpLock?: boolean;
  RoleName?: string;
  RegionName?: string;
  Address: string;
  Bio: string;
  PhoneNumber: string;
  Designation?: string;
  ProfilePictureUrl?: string;
  Country: string;
  State: string;
  ZipCode?: string;
  TimeZone?: string;
  IsVerified: boolean;
  TenantId?: string;
  IsExternal?: boolean;
}

export interface CustomQuestionResponse {
  Id: string;
  Question: string;
  Answer: string;
}

export interface bookExternalMeeting {
  DurationInMinutes: number;
  TimeZone: string;
  SelectedDateAndTime: string;
  FullName: string;
  Email: string;
  Location: string;
  GuestEmails: string[];
  // CustomQuestionAnwsers: string;
  AdditionalInfo: string;
  ExternalMeetingId: string;
  ReasonForCancelling: string;
  ReasonForReSchedulling: string;
  CustomQuestionAnwsersDto?: CustomQuestionResponse;
}

export interface RescheduleBookedExternalMeeting {
  DurationInMinutes: number;
  TimeZone: string;
  SelectedDateAndTime: Date | string;
  FullName: string;
  Email: string;
  Location: string;
  GuestEmails: string[];
  CustomQuestionAnwsers?: string;
  AdditionalInfo: string;
  ExternalMeetingId: string;
  ReasonForCancelling: string;
  ReasonForReSchedulling: string;
  CustomQuestionAnwsersDto?: {
    Question: string;
    Answer: string;
    CustomQuestionId: string;
  }[];
}

export interface responseParams {
  MeetingId: string;
  AcceptedUser: string;
  ResponseType: string;
  Invitee: string;
  InviteeEmail: string;
  AcceptedUserEmail: string;
  subdomain: string;
}

export interface acceptorrejectPayload {
  NewProposedStartDateAndTime: string;
  NewProposedEndDateAndTime: string;
  MeetingId: string;
  RequesterEmail: string;
  Reason: string;
  Accepted: boolean;
  UserId: string;
  Subdomain: string;
}

export interface ProposeNewDateAndTimeForMeetingRequest {
  NewProposedStartDateAndTime: string;
  NewProposedEndDateAndTime: string;
  MeetingId: string;
  RequesterEmail: string;
  Reason: string;
}

export interface SubsequentMeetingDate {
  CalenderMeetingId: string;
  Id: string;
  NotificationSent: boolean;
  SubsequentMeetingDateTime: string;
}

export interface BookedExternalMeeting {
  AdditionalInfo: string;
  BookedOn: string;
  CancelMeetingLink: string;
  CustomQuestionAnswer: CustomQuestionResponse[];
  DurationInMinutes: number;
  Email: string;
  ExternalMeeting: IExternalMeeting;
  ExternalMeetingId: string;
  FullName: string;
  GuestEmails: string;
  Id: string;
  IsCancelled: boolean;
  Location: string;
  PersonalScheduleId: string;
  ReScheduleMeetingLink: string;
  ReScheduledOn: any;
  ReasonForCancelling: string;
  ReasonForReSchedulling: string;
  SelectedDateAndTime: string;
  TimeZone: string;
  StartDate?: string;
  EndDate?: string;
  InternalMembers: TeamMemberModel[];
  ExternalMembers: any[];
  fID?: string;
  MeetingOwner: ExternalMeetingOwnerDTO;
}

export interface ExternalMember {
  FullName: string;
  Email: string;
}

export interface CustomQuestionAnswer {
  Id: string;
  Question: string;
  Answer: string;
  Email: string;
  BookedExternalMeetingId: string;
  CustomQuestionId: string;
}

export interface AcceptOrRejectNewProposedDateOrTimeRequest {
  NewProposedStartDateAndTime: string;
  NewProposedEndDateAndTime: string;
  MeetingId: string;
  RequesterEmail: string;
  Reason: string;
  Accepted: boolean;
  Subdomain: string;
  UserId: string;
}

export interface UpdateOrRescheduleSubsequentMeetingRequest {
  SubsequentMeetingId: string;
  UserId: string;
  Name: string;
  StartDate: string;
  EndTime: string;
  MeetingDuration: string;
  MakeSchdulePrivate: boolean;
  NotifyMe?: string;
  Frequency: string | null;
  InvitedUsers: string[];
  MeetingStatus?: string;
  NotifyMeInMinutes?: number;
  ExternalTeamMemberEmails?: string[];
  RescheduleCount?: number;
  CustomFrequency?: {
    RepeatEvery: string;
    RepeatCount: number;
    RepeatOn: string;
    EndStatus: number;
    EndsOn: string;
    EndsAfter: number;
    CalenderMeetingId: string;
  };
  ReoccuringDeleteOptions?: number;
  UpdatedBy?: string;
  SubDomain?: string;
  AttachmentBase64?: {
    Base64String: string;
    FileName: string;
  }[];
  AIResheduleForMeetingsThatDidntHappen?: boolean;
  AIReschedule?: boolean;
}

export interface TimeBreakdown {
  Date: string | null;
  DayOfTheWeek: string;
  ExternalMeetingId: string;
  Id: string;
  PersonalSchedule: any;
  PersonalScheduleId: string;
  ScheduleName: string;
  SelectedTimeSlots: string | null;
  TimeBreakDown: string;
  UserId: string;
}

export interface MeetingTeamMember extends ITeamMember {
  id: string;
  email: string;
  name: string;
  photoURL: string;
  avatarText: string;
  designation?: string;
  skills?: string[];
  isExternalMember?: boolean;
}

export interface UpdateExternalBookedMeetingPayload {
  BookedExternalMeetingId: string;
  DurationInMinutes: number;
  SelectedDateAndTime: string;
  InternalMemberIds: string[];
  ExternalMemberEmails: string[];
  SubDomain: string;
}

export interface LockOrUnLockExternalBookingPayload {
  TimeBreakDownId: string;
  ExternalMeetingId: string;
  Lock: boolean;
}

export interface UploadDocumentPayload {
  MeetingId: string;
  SubsequentMeetingId?: string;
  ReoccuringDeleteOptions?: number;
  Files: File[];
}

export interface CompanyDTO {
  Id: string;
  CompanyName: string;
  WorkSpace: string;
  ContactNo?: string;
  Subdomain: string;
  VerifiedEmailDomain: string;
  DateCreated: string;
  UpdatedBy?: string;
  LastUpdate: string;
  isSchemaCreated: boolean;
  LastMigration: string;
  AdminId: string;
  LogoUrl?: string;
  CompanySize: number;
  Status?: string;
  Country: string;
  CountryCode: string;
  CompanyType?: string;
  RegNumber?: string;
  Industry: string;
}

export interface ExternalMeetingOwnerDTO {
  AmountPerHour: number;
  Currency: string | null;
  Designation: string | null;
  Email: string;
  FirstName: string;
  Id: string;
  LastName: string;
  MiddleName: string | null;
  PhoneNumber: string;
  ProfileUrl?: string;
  Role: string | null;
  ProfilePictureUrl?: string;
  CompanyDetails?: CompanyDTO;
}

export interface ITimezone {
  id: string;
  name: string;
  value: string;
}

export enum BookingInformationStatus {
  Scheduled = 'scheduled',
  Rescheduled = 'rescheduled',
  Cancelled = 'cancelled',
}

export interface ExternalMeetingResponse {
  CompanyDetails: any;
  CreatedBy: ExternalMeetingOwnerDTO;
  ExternalMeeting: IExternalMeeting;
  PersonalSchedules: any[];
}
