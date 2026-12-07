export interface ISchedule {
  Available: boolean;
  CreatedAt: string;
  Date: string;
  Day: string;
  EndTime: string;
  ExceptionReason: string;
  Id: string;
  IsDeleted: boolean;
  ScheduleIsPublic: boolean;
  ScheduleName: string;
  StartTime: string;
  TeamMatesCanSee: boolean;
  TimeZone: string;
  UpdatedAt: string;
  User?: null;
  UserId: string;
}

export interface sheduleModal  {
  Id?: string
  Day?: string
  ScheduleName?: string
  Available?: boolean
  ScheduleIsPublic?: boolean
  TeamMatesCanSee?: boolean
  StartTime?: Date
  EndTime?: Date
  AvailableForMeetingsEmergencyHours?: boolean
  AvailableForTasksEmergencyHours?: boolean
  AvailableForSprintsEmergencyHours?: boolean
  TimeZone?: string
  UserId?: string
}