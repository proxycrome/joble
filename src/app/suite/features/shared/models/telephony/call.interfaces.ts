import { CallStatus, Platform } from './call.enums';

export interface CallSessionDto {
  SessionId: string;
  LiveKitToken: string;
  LiveKitUrl: string;
  TwilioCallSid: string;
  FromNumber: string;
  ToNumber: string;
  Status: string;
  CreatedAt: string;
  Participants: string[];
}

export interface CallParticipantDto {
  UserId: string;
  DisplayName: string;
  JoinedAt: string;
}

export interface CallEnded {
  SessionId: string;
  EndedBy: string;
  EndedAt: string;
  Reason?: string;
}

export interface ParticipantAdded {
  SessionId: string;
  ParticipantId: string;
  DisplayName: string;
  AddedBy: string;
  JoinedAt: string;
}

export interface ParticipantRemoved {
  SessionId: string;
  ParticipantId: string;
  RemovedBy: string;
  Reason: string;
  RemovedAt: string;
}

export interface CallStatusUpdate {
  callId: string;
  status: CallStatus;
  callSid: string;
  timestamp: string;
  acceptedBy?: string;
}

export interface WebRTCCallSession {
  CallId: string;
  CallSid: string;
  EnableAI: boolean;
  EnableRecording: boolean;
  Flow: string;
  FromNumberId: string;
  FromUser: string;
  Instructions: any;
  MaxParticipants: number;
  Status: string;
  ToNumber: string;
  UserDisplayName: string;
  WebRTCAccessToken: string;
}

export interface IncomingCallSession {
  callId: string;
  from: string;
  hasWebRTCAgent: boolean;
  preferredAgent: string;
  timestamp: string;
  to: string;
}

export interface CallSession {
  meta: IncomingCallSession | null;
  status?: CallStatus;
  callId?: string;
  from: string;
  to: string;
  direction: 'incoming' | 'outgoing';
  accepted?: boolean;
  acceptedBy?: string;
  deviceId?: string;
  minimised?: boolean;
  isActiveDevice?: boolean;
}

export interface AcceptCallRequest {
  CallId: string;
  UserId: string;
  UserName: string;
  Platform: Platform;
}

export interface AcceptCallResponse {
  AcceptedBy: string;
  AccessToken: string;
  CallId: string;
  Status: CallStatus;
}

export interface EndCallRequest {
  CallSid: string;
  UserId: string;
  Reason: string;
  Subdomain: string;
}
