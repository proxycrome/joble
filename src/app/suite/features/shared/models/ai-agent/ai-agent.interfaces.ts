import {
  AiPhoneActivityStatus,
  AiPhoneActivityType,
  AiPhoneAgentViews,
} from './ai-agent.enums';

export interface AiPhoneAgentQuickAction {
  title: string;
  view: AiPhoneAgentViews;
}

export interface AiPhoneActivity {
  Id: string;
  CampaignId: string;
  CampaignName: string;
  ContactName: string;
  ContactPhone: string;
  ContactDepartment: string;
  ActivityType: AiPhoneActivityType;
  Status: AiPhoneActivityStatus;
  ActivityDescription: string;
  AIResponse: string;
  DurationInSeconds: number;
  ActivityDate: string;
  FormattedActivityDate: string;
  FormattedDuration: string;
  CallRecordingUrl: string;
}

export interface AiPhoneActivitiesRequest {
  CampaignId?: string;
  ContactName?: string;
  StartDate?: string;
  EndDate?: string;
  PageNumber: number;
  PageSize: number;
  SearchTerm?: string;
}

export interface AiPhoneActivityMetricRequest {
  StartDate: string;
  EndDate: string;
  Period: string;
}
