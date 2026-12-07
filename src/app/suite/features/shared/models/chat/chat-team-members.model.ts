import { USER_STATUSES } from '../../../product-packages/features/chat/model/interfaces';

export interface ChatTeamMembers {
  Id: string;
  FirstName: string;
  LastName: string;
  Email: string;
  Username: any;
  IpAddress: any;
  IsIpLock: boolean;
  RoleName: any;
  RegionName: any;
  Address?: string;
  Bio?: string;
  PhoneNumber?: string;
  ProfilePictureUrl?: string;
  Country?: string;
  State?: string;
  Skills?: any;
  ZipCode: any;
  TimeZone?: string;
  IsVerified: boolean;
  selected?: boolean;
  Designation?: string;
}

export interface TeamMemberProfile {
  id?: string;
  bio?: string;
  email?: string;
  username?: string;
  phone?: string;
  profilePictureUrl?: string;
  skills?: any;
  role?: string;
  showInitial?: boolean;
  status?: USER_STATUSES;
  designation?: string;
}
