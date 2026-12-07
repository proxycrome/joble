import { CompanyModel } from '../company/company.model';
import { userProfileModel } from './profile.model';

interface IUser {
  Id: string;
  UserName: string;
  Email: string;
  AccessToken: string;
  RefreshToken: string;
  Role: string;
  newRole: string;
  userCompany: {};
  UserKycInfo: {};
  CompanyTwoFactorSettings: {};
}

export class UserModel implements IUser {
  Id = '';
  UserName = '';
  Email = '';
  AccessToken = '';
  RefreshToken = '';
  Role = '';
  newRole = '';
  user = {};
  userCompany: CompanyModel = new CompanyModel();
  UserKycInfo = {};
  userPermissions = [];
  userPermittedApp = [];
  userProfile: userProfileModel = new userProfileModel();
  UserType = '';
  CompanyTwoFactorSettings: any = {};
  HasAccessToWiki?: boolean;
}

interface IUnemployedUser {
  Id: string;
  UserName: string;
  Email: string;
  AccessToken: string;
  RefreshToken: string;
  Role: string;
  newRole: string;
  UserKycInfo: {};
}

export class UnemployedUserModel implements IUnemployedUser {
  Id = '';
  UserName = '';
  Email = '';
  AccessToken = '';
  RefreshToken = '';
  Role = '';
  newRole = '';
  UserKycInfo = {};
}
export class createUserModel {
  UserName = '';
  Email = '';
  Role = '';
  newRole = '';
  userCompany: CompanyModel = new CompanyModel();
}

export class companyUser {
  Id: string = '';
  UserId: string = '';
  Email: string = '';
  FirstName: string = '';
  LastName: string = '';
  DateCreated: Date = new Date();
  UpdatedBy: string = '';
  LastUpdate: Date = new Date();
  IsVerified: boolean = true;
}

export class SigninModel {
  Email = '';
  Password = '';
  RememberMe = false;
  Application = '';
}
export class UnemployedSigninModel {
  Email = '';
  Password = '';
  RememberMe = false;
}
export class ForgotPasswordModel {
  Email = '';
}

export class UnemployedForgotPasswordModel {
  Email = '';
}

export class GoogleSigninModel {
  GoogleAuthId = '';
  Email = '';
  GoogleAuthToken = '';
}

export class MicrosoftSigninModel {
  MicrosoftAuthId = '';
  Email: any;
  MicrosoftAccessToken = '';
}

// export class RegisterModel  {
//     Email = '';
//     Password = '';
//     RememberMe = false;
// }

export class createTenantModel {
  Logo?: string = '';
  tenant = {
    CompanyName: '',
    Subdomain: '',
    ContactNo: '',
    CompanySize: '',
  };
  companyAdmin = {
    Email: '',
    Password: '',
    ConfirmPassword: '',
    FirstName: '',
    LastName: '',
    MiddleName: '',
    PhoneNumber: '',
    GoogleAuthToken: '',
    GoogleAuthId: '',
  };
}
export class createUnemployedModel {
  unemployed = {
    Email: '',
    Profession: '',
    Password: '',
    ConfirmPassword: '',
    FirstName: '',
    LastName: '',
    MiddleName: '',
    PhoneNumber: '',
    GoogleAuthToken: '',
    GoogleAuthId: '',
  };
}

export interface registerNewInvite {
  Email: string;
  Password: string;
  SendMail: true;
  ConfirmPassword: string;
  FirstName: string;
  LastName: string;
  MiddleName: string;
  Gender: string;
  Role: string;
  PhoneNumber: string;
  DateOfBirth: string;
  InvitedBy: string;
  PasswordCreatedByAdmin: true;
  TenantId: string;
  CountryCode: string;
  Country: string;
  PhoneCountryCode: string;
  Application: string;
  CompanyEmail: string;
}

export interface initInvite {
  email: string;
  tenantId: string;
  application: string;
  companyEmail: string;
}

export interface usertoCompany {
  email: string;
  role: string;
  CompanID: string;
}

export interface toggleActivityPayload {
  userIds: string[];
  categories: string[];
  teamId: string;
  eraseAcitivity: number;
  logActivity: boolean;
}

export interface updateProfileModel {
  UserId: string;
  PhoneNumber: string;
  Address?: string;
  ZipCode?: string;
  CountryCode?: string;
  Gender?: string;
  Country?: string;
  TimeZone?: string;
  State?: string;
  Bio?: string;
  DateOfBirth?: string;
  Profession?: string;
  Designation?: string;
  ProfilePicture?: string;
  FirstName: string;
  LastName: string;
  MiddleName?: string;
  Email?: string;
  TenantWorkSpace?: string;
  TenantCompanyAddress?: string;
  TenantBusinessRegistrationNumber?: string;
}
