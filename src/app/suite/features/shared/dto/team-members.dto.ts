export interface TeamMembersDTO {
  user: any;
  Data: TeamMembersDataDTO[];
  ResponseCode: string;
  ResponseMessage: string;
}

export interface TeamMembersDataDTO {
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
  ZipCode: any;
  TimeZone?: string;
  IsVerified: boolean;
}
