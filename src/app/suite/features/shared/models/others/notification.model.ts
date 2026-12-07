
// export class NotificationModel {
//     UserProfileId: string ='';
//     NotificationId: string = '';
//     IsRead: boolean = false;
//     Disappear: boolean = false
//     UserProfile: any;
//     Notification: any = {};
//     notifications: any = [];
// }

export interface NotificationModel {
  UserProfileId: string
  NotificationId: string
  IsRead: boolean
  Disappear: boolean
  CreatedOn: string
  ReadOn: string
  UserProfile: any
  Notification: Notification
}

export interface Notification {
  Id: string
  Message: string
  Event: string
  EventId: string
  CreatedAt: string
  CreatedBy: string
  UserNotification: any[]
  CreatedByProfileDetails: CreatedByProfileDetails
}

export interface CreatedByProfileDetails {
  Id: string
  FirstName: string
  LastName: string
  MiddleName: any
  PhoneNumber: string
  Email: string
  ProfileUrl: string
  Role: any
  Designation: any
  Currency: any
  AmountPerHour: any
}
