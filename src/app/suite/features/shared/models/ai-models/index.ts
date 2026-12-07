export interface MessageSuggestionRequest {
  source: 'sender' | 'receiver';
  message: string;
}

export interface MessageSuggestionResponse {
  success: boolean;
  message: string;
  data: {
    suggested_message: string;
  };
}

export interface AISkillSuggestion {
  skill: string;
  skill_level: string;
}

export interface MeetingEfficiencyResponse {
  success: boolean;
  message: string;
  error?: string;
  team_member_matches: Record<string, number>;
  overall_skill_match: number;
  skill_distribution: Record<string, number>;
}

export interface MeetingAttendanceResponse {
  message: string;
  success: boolean;
  error?: string;
  attendance_percentage: number;
  invited_attendance_percentage: number;
  calendar_invitees_count: number;
  attendees_count: number;
  uninvited_count: number;
  invitee_attendance: Record<string, number>;
}

export interface MeetingPunctualityResponse {
  success: boolean;
  message: string;
  error?: string;
  meeting_id: string;
  meeting_punctuality: number;
  individual_punctualities: Record<string, number>;
}

export interface MeetingEfficiencyScoreResponse {
  meeting_id: string;
  efficiency_score: number;
}

export interface MeetingEffectivenessResponse {
  success: boolean;
  message: string;
  effectiveness_score: number;
  deviation_minutes: number;
}

export interface MeetingEngagementResponse {
  message: string;
  success: boolean;
  error: string | null;
  engagement_score: number;
  contributor_scores: Record<string, any>;
}

export interface MeetingMetricResponse {
  punctuality: number;
  attendance: number;
  engagement: number;
  skill_match: number;
}
