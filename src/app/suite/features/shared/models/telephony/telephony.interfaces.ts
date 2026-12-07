import { CallStatus } from './call.enums';
import { CallSessionDto, WebRTCCallSession } from './call.interfaces';

export interface InitiateCallRequest {
  UserId: string;
  FromNumberId: string;
  ToNumber: string;
  UserDisplayName: string;
  MaxParticipants: number;
  EnableRecording: boolean;
  EnableAI: boolean;
  Subdomain: string;
}

export interface AnswerCallRequest {
  UserId: string;
  CallSid: string;
  LiveKitRoomName: string;
  UserDisplayName: string;
}

export interface EndLiveKitCallRequest {
  SessionId: string;
  UserId: string;
  CallSid: string;
  LiveKitRoomName: string;
  Reason: string;
}

export interface AcceptInboundCallRequest {
  CallId: string;
  UserId: string;
  UserName: string;
}

export interface AddParticipantToCallRequest {
  SessionId: string;
  ParticipantId: string;
  ParticipantName: string;
  PhoneNumber: string;
  IsPhoneNumber: true;
  FromNumber: string;
  AddedBy: string;
  Role: string;
}

export interface RemoveParticipantFromCallRequest {
  SessionId: string;
  ParticipantId: string;
  RemovedBy: string;
  Reason: string;
}

export interface ForwardCallRequest {
  SessionId: string;
  CallSid: string;
  ForwardedBy: string;
  ToNumber: string;
  ToUserId: string;
  ToDisplayName: string;
  FromNumber: string;
  IsTransfer: boolean;
  Reason: string;
}

export interface CallData {
  FromPhoneNumberId: string;
  ToPhoneNumber: string;
  UserDisplayName: string;
  Session?: WebRTCCallSession | null;
}

export interface CallHistoryRequest {
  phoneNumberId: string;
  startDate: string;
  endDate: string;
}

export enum CallDirection {
  Inbound,
  Outbound,
}

export enum CallHistoryStatus {
  Initiated = 1,
  Ringing,
  Answered,
  Completed,
  Failed,
  Busy,
  NoAnswer,
  Cancelled,
}

export interface Call {
  Id: string;
  FromNumber: string;
  ToNumber: string;
  Direction: CallDirection;
  Status: CallHistoryStatus;
  StartTime: string;
  EndTime: string;
  Duration: number;
  Cost: number;
  TwilioCallSid: string;
  RecordingUrl: string | null;
}
