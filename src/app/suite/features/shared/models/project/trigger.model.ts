export class TriggerModel {
    Id : string = "";
    TriggerName : string = "";
    TriggerReason : string = "";
    TriggerTime : Date = new Date;
    Action : string = "step1";
    ProjectMgmt_ProjectId : string = ""
}


export class createTriggerModel {
    TriggerName: string = "";
    Reasons: string[] = [];
    TriggerDateAndTime: any[] = [];
    Action!: string;
    ParticipantsIds: string[] = [];
    ProjectId?: string = "";
    TodoId?: string = "";
    Email: boolean = false;
    SMS: boolean = false;
    Notification: boolean = false;
}