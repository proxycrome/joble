import { BaseModel } from "../base/base.model";

export class ScheduleModel extends BaseModel{
    override Id = '';
    ScheduleName = '';
    Date = new Date();
    Day = '';
    Available = true;
    ScheduleIsPublic = true;
    TeamMatesCanSee = true;
    AvailableForMeetingsEmergencyHours = true;
    AvailableForTasksEmergencyHours = true;
    AvailableForSprintsEmergencyHours = true;
    StartTime = new Date();
    EndTime = new Date();
    TimeZone = '';
    TimeBreakDown = [];
    SelectedTimeSlots = [];
    UserId = '';
    User = '';
    CreatedAt = new Date();
    UpdatedAt = new Date();
    IsDeleted = false;

    constructor() {
        super();
    }
}