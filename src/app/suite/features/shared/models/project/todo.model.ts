import { BaseModel } from "../base/base.model";
import { SprintFile } from "./file.model";
import { SprintTag } from "./tag.model";

export class TodoModel extends BaseModel {
    TodoName : string = "";
    TodoId : string = "";
    TodoDescription : string = "";
    TodoSummary : string = "";
    Status : string = "";
    CreatedDate : Date = new Date;
    DueDate : Date = new Date;
    ProjectMgmt_ProjectId : string = "";
    SprintProjectId : string = "";
    Members: [] = [];
    Priority : number = 0;
    Name : string = "";
    TodoStatus : string = "Todo";
    ProjectMgmt_TodoUsers: [] = [];
    StartDate : Date = new Date;
    EndDate : Date = new Date;
    Duration : string = "";
    SprintTags: SprintTag[] = [];
    SprintFiles: SprintFile[] = [];
    ExternalTeamMember: string= "";
    TimeSpent: string = "00:00:0x"
    AssignedTo: any = {};
    ProjectTags: Tag[] = []; 
    StartDateAndTime?: any;
    constructor() {
        super();
    }
}

export class createTodoModel {
    // TodoName : string = "";
    TodoDescription : string = "";
    TodoSummary : string = "";
    Status : string = "Active";
    Members: string[] = [];
    Priority : string = "Normal";
    StartDate : Date = new Date;
    EndDate : Date = new Date;
    TagIds: SprintTag[] = [];
    ExternalTeamMember: string = "";
    UploadFile = [];
};

export enum todoStatus {
    TODO = 'Todo',
    INPROGRESS = 'InProgress',
    ONHOLD = 'OnHold',
    REVIEW = 'Review',
    COMPLETED = 'Completed',
    OVERDUE = 'Overdue',
    BACKLOG = 'Backlog'
};

export interface Tag {
  Id: string
  TagName: string
  TenantId: string
  ProjectMgmt_ProjectId: any
  projectMgmt_Project: any
  ProjectMgmt_TodoId: string
  projectMgmt_Todo: any
  TimeSheetId: any
  TimeSheet: any
  UserId: string
}