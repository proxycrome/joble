export enum AiPhoneAgentViews {
  Main,
  Call,
  Automation,
  History,
}
export enum AiOutreachAutomationViews {
  Main,
  Contacts,
  OutboundCalls,
}

export enum AiPhoneActivityType {
  AIInBound = 'AI In-Bound',
  AIOutBound = 'AI Out-Bound',
  MyOutBound = 'My Out-Bound',
}

export enum AiPhoneActivityStatus {
  NoAnswer = 'No Answer',
  FollowRequired = 'Followup required',
  MeetingScheduled = 'Meeting scheduled',
  TransferredToHuman = 'Transferred to human',
  Completed = 'Completed',
}

export enum AiVoice {
  Jude = 1,
  Tara = 2,
}

export enum AiPhoneActivityMetricFilter {
  ThisWeek,
  LastWeek,
  ThisMonth,
  LastMonth,
}
