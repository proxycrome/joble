export enum CallStatus {
  Initiated = 'initiated',
  Ringing = 'ringing',
  InProgress = 'in-progress',
  Answered = 'answered',
  Completed = 'completed',
  Failed = 'failed',
  Busy = 'busy',
  NoAnswer = 'no-answer',
  Cancelled = 'cancelled',
}

export enum CallEvents {
  CallSessionCreated = 'CallSessionCreated',
  ParticipantJoined = 'ParticipantJoined',
  CallEnded = 'CallEnded',
  ParticipantAdded = 'ParticipantAdded',
  ParticipantRemoved = 'ParticipantRemoved',
  CallStatusUpdate = 'CallStatusUpdate',
  IncomingWebRTCCall = 'IncomingWebRTCCall',
  IncomingCall = 'IncomingCall',
}

export enum CallNotificationEvents {
  CallStatusUpdate = 'CallStatusUpdate',
}

export enum Platform {
  Android = 1,
  IOS = 2,
  WEB = 3,
}
