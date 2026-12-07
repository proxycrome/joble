import { AiVoice } from '../ai-agent';
import { CampaignExpectedOutcome, CampaignStatus } from './contact.enums';

export interface Contact {
  Id: string;
  UserId: string;
  Name: string;
  Email: string;
  PhoneNumber: string;
  CreatedAt: string;
  ModifiedAt: string;
  Industry: string;
  CreatedBy: string;
  UpdatedAt: string;
  UpdatedBy: string;
}

export interface CreateContactRequest {
  UserId: string;
  Name: string;
  Email: string;
  PhoneNumber: string;
  Industry: string;
}

export interface CreateBulkContactRequest {
  Contacts: CreateContactRequest[];
}

export interface UpdateContactRequest {
  Id: string;
  UserId: string;
  Name: string;
  Email: string;
  PhoneNumber: string;
  Industry: string;
}

export interface CreateCampaignRequest {
  GroupId: string;
  PhoneNumber: string;
  ExpectedOutcome: CampaignExpectedOutcome;
  UserId: string;
  ExternalMeetingId?: string;
}

export interface UpdateCampaignRequest {
  Id: string;
  GroupId: string;
  PhoneNumber: string;
  ExpectedOutcome: CampaignExpectedOutcome;
  Status: CampaignStatus;
  UserId: string;
  ExternalMeetingId?: string;
}

export interface UpdateCampaignStatusRequest {
  CampaignId: string;
  UserId: string;
  Status: CampaignStatus;
}

export interface AddContactsToCampaignRequest {
  CampaignId: string;
  ContactIds: string[];
  UserId: string;
}

export interface Campaign {
  CreatedAt: string;
  CreatedBy: string;
  ExpectedOutcome: string;
  Group: ContactGroup;
  GroupId: string;
  Id: string;
  PhoneNumber: string;
  Status: CampaignStatus;
  UpdatedAt: string;
  UpdatedBy: string;
  UserId: string;
  ExternalMeetingId?: string;
}

export interface PhoneNumber {
  Assignments: any[];
  Balance: number;
  Capabilities: any[];
  CountryCode: string;
  CreatedAt: string;
  FriendlyName: string | null;
  Id: string;
  IsActive: boolean;
  IsRegistered: boolean;
  Number: string;
  TwilioSid: string | null;
  UpdatedAt: null;
}

export interface UserContact {
  AssignedAt: string;
  AssignedBy: string;
  Id: string;
  PhoneNumber: PhoneNumber;
  PhoneNumberId: string;
  UserId: string;
  UserProfile: any;
}

export interface CreateContactGroupRequest {
  Name: string;
  SalePitch: string;
  ContactIds: string[];
  UserId: string;
  AttachmentFile?: File;
  Language: string;
  PreferredVoiceAI: AiVoice;
}

export interface UpdateContactGroupRequest {
  Id: string;
  Name: string;
  SalePitch: string;
  ContactIds: string[];
  UserId: string;
  Status: number;
}

export interface ContactsGroupActionRequest {
  GroupId: string;
  ContactIds: string[];
  UserId: string;
}

export interface UpdateContactGroupStatusRequest {
  GroupId: string;
  Status: number;
  UserId: string;
}

export interface UploadContactGroupFileRequest {
  GroupId: string;
  AttachmentFile: File;
  UserId: string;
}

export interface ContactGroup {
  Id: string;
  Name: string;
  SalePitch: string;
  ContactIds: string[];
  Contacts: Contact[];
  Status: number;
  UserId: string;
  CreatedAt: string;
  UpdatedAt: string;
  CreatedBy: string;
  UpdatedBy: string;
  AttachmentFileName: string | null;
  AttachmentFileSize: string | null;
  AttachmentFileType: string | null;
  AttachmentFileUrl: string | null;
}

export type ContactKeys =
  | 'Industry'
  | 'Name'
  | 'Email'
  | 'PhoneNumber'
  | 'CreatedAt';
