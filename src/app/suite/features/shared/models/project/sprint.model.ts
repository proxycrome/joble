import { BaseModel } from "../base/base.model";
import { CompanyModel } from "./company.model";
import { SprintFile } from "./file.model";
import { SprintTag } from "./tag.model";
import { TimeSheet } from "./timesheet.model";
import { TodoModel } from "./todo.model";
import { TriggerModel } from "./trigger.model";

export class SprintModel extends BaseModel{
    Name = '';
    Summary = '';
    Description = '';
    StartDate = new Date();
    EndDate = new Date();
    // ExternalMembers = [];
    Duration = '';
    Status = 'Active';
    Priority = ''
    
    // SprintProjectId = '';
    ProjectMgmt_ProjectId = '';
    Hours = 0;
    TriggerName = null;
    TimeTrigger = null;
    TimeTrigger2 = null;
    CompanyId = '';
    Todos = null;
    sprintMgmt_SprintUsers = null;
    Check = null;
    tenantId = null;
    Company = CompanyModel;
    TimeSheet : TimeSheet[] = [];
    SprintFiles : SprintFile[] = [];
    SprintTags: SprintTag[] = [];
    SprintTriggers : TriggerModel[] = [];
    
    
    SprintId: string = '';
    
    TagIds: string[] = [];
    ExternalMembersEmails: string[] = [];
    UserId: string = "";
    SubDomian: string = "localhost";
    memberIds: string[] = [];
    StartTime = new Date();
    EndTime =  new Date();
    SprintMembers: any;
    PercentageCompleted: any;

    constructor() {
        super();
    }

    // adaptSprint(sprint: any) {
    //    return {
    //        SprintId: sprint.ProjectId,
    //        SprintName: sprint.Name,
    //        Summary: sprint.Summary,
    //        Description: sprint.Description,
    //        StartDate: sprint.StartDate,
    //        EndDate: sprint.EndDate,
    //        ExternalMembers: sprint.ExternalMembers,
    //        SprintDuration: sprint.SprintDuration,
    //        SprintStatus: sprint.Status,
    //        Priority: sprint.Priority,
    //        SprintProjectId: sprint.SprintProjectId,
    //        Hours: sprint.Hours,
    //        TriggerName: sprint.TriggerName,
    //        TimeTrigger: sprint.TimeTrigger,
    //        TimeTrigger2: sprint.TimeTrigger2,
    //        CompanyId: sprint.CompanyId,
    //        Duration: sprint.Duration,
    //        Todos: sprint.Todos,
    //        Check: sprint.Check,
    //        tenantId: sprint.tenantId,
    //        Company: sprint.Company,
    //        sprintMgmt_SprintUsers: sprint.projectMgmt_ProjectUsers,
    //        TimeSheet : sprint.TimeSheet,
    //        SprintFiles : sprint.ProjectFiles,
    //        SprintTags: sprint.ProjectTags,
    //        SprintTriggers : sprint.ProjectTriggers
    //    }
    // }
};
export class createSprintModel {
    Name = '';
    Summary = '';
    Description = '';
    StartDate = new Date();
    EndDate = new Date();
    TagIds = [];
    ExternalMembersEmails: string[] = [];
    memberIds: string[] = [];
    Status = '';
    StartTime = new Date();
    EndTime =  new Date();
    Duration = "";
    UserId = "";
    // StartTime = "";
    // EndTime =  "";
    // SprintProjectId = '';
};


export class SprintReportModel extends BaseModel {
    SprintName = '';
    Summary = '';
    Description = '';
    StartDate = new Date();
    EndDate = new Date();
    TagIds = [];
    ExternalMembersEmails: string[] = [];
    memberIds: string[] = [];
    Status = '';
    StartTime = new Date();
    EndTime =  new Date();
    Duration = "";
    UserId = "";
    SprintAnalytics: any = {};
    // StartTime = "";
    // EndTime =  "";
    // SprintProjectId = '';

    TeamMembers = [];
    ProjectFilesUrls = [];
    TodoSummary: any = {};
    totalTimeTracked = "00:00:00";
    PercentageCompleted!: any;

};

