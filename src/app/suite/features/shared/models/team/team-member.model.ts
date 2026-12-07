import { USER_STATUSES } from '../../../product-packages/features/chat/model/interfaces';
import { BaseModel } from '../base/base.model';

export interface TeamMemberSkill {
  Id: string;
  UserId: string;
  Category: string;
  Skill: string;
  CreatedOn: string;
  UpdatedOn: string | null;
  User: any | null;
}

export interface TeamMemberModel {
  Id: string;
  FirstName: string;
  LastName: string;
  Email: string;
  Username?: any;
  IpAddress?: any;
  IsIpLock?: boolean;
  RoleName?: any;
  RegionName?: any;
  Address?: string;
  Bio?: string;
  PhoneNumber?: string;
  ProfilePictureUrl?: any;
  Country?: string;
  State?: string;
  ZipCode?: any;
  TimeZone?: string;
  IsVerified?: boolean;
  selected?: boolean;
  Status?: USER_STATUSES;
  Designation?: string;
  Skills?: { [key: string]: TeamMemberSkill[] };
  IsExternal?: boolean;
}

export interface TeamMemberWithSkillsModel {
  skills?: any[];
  id: number;
  created_at: string;
  updated_at?: string;
  country?: string;
  phone?: string;
  email?: string;
  profession?: string;
  bio?: string;
  resume?: string;
  picture?: string;
  user?: any;
  onboarding_complete: boolean;
  about_me?: string;
  headline?: string;
  referral_code: null;
  gender?: string;
  is_student: boolean;
  embeddings_generated: boolean;
  auth_tenant_id: string;
  auth_user_id: string;
}

export enum companyUserInviteStatus {
  Pending = 'PendingFinalization',
  Expired = 'Expired',
}
