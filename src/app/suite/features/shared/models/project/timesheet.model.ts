import { BaseModel } from "../base/base.model";
import { SprintFile } from "./file.model";
import { SprintTag } from "./tag.model";

export class TimeSheet extends BaseModel {
    // Id : string = "" ;
    // Summary : string = "";
    // CreatedBy : string = "";
    // UpdatedBy : string = "";
    // CreatedTime : Date = new Date ;
    // LastUpdate : Date = new Date ;
    // Description : string = "";
    // SprintFiles: SprintFile[] = [];
    // StartDate : Date = new Date ;
    // EndDate : Date = new Date ;
    // Duration : string = "";
    // Status : string = "InProgress";
    // Priority : string = "InProgress";
    // SprintTags: SprintTag[] = [];
    // Comments : string = "";
    // ProjectMgmt_ProjectId : string = "";
    // UserId : string = "";


      TodoId: string = "";
      TodoName: string = "";
      TodoDescription: string = "";
      TodoSummary: string = "";
      CreatedDate: Date = new Date;
      DueDate: Date = new Date;
      Priority: string = "Normal";
      TodoStatus: string = "Todo";
      StartDate: Date = new Date;
      EndDate: Date = new Date;
      Duration: string = "";
      WillBeDueIn: any =  null;
      Comment: any =  null;
      ExistingTodoLink: any =  null;
      TimeSpent: string = "";
      TimeLeft: string = "";
      IsBillable: boolean =  false;
      AmountPerHour: any =  null;
      AssignedTo: any =  null;
      AssignedToEmail: any =  null;
      AssignedToId: any =  null;
      ProjectName: any =  null
      TodoValue: number =  0;
      ActualHours: string =  '';
      ExpectedHours: string =  '';
      RegisteredHours: string =  '';
      LockTodo: boolean = false;
      
  }

export class createTimeSheet {
    Summary: string = "";
    TodoName: string = "";
    Description: string = "";
    StartTime: string = '';
    EndTime: string = '';
    StartDate: string = '';
    Duration: string = "";
    Status: string = "InProgress";
    DateLogged?: string = '';
    Comments: string = "";
    TimeSpent: any = "";
    MemberId: string = "";
    ClientName: string = "";
    Tags = [];
    ProjectId: string = "";
    IsBillable: boolean = true;
    AmountPerHour: number = 0;
    UserId: string = ""
    SprintId: string = ""
}