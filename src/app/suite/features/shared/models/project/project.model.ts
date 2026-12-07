import { BaseModel } from "../base/base.model";

export class ProjectModel extends BaseModel{
    Name = '';
    StartDate = new Date();
    EndDate = new Date();
    Duration = '';
    Status = '';
    Amount = 0;
    IsBillable = true;
    AmountPerSelectedFrequency = 0;
    ExpectedProjectValue = 0;
    CurrencySymbol: string = '';
    AmountFrequency: string = 'Hourly';
    ProjectStatus = 'Active';
    Creator: any
    projectMgmt_ProjectUsers = []
    members = []
    constructor() {
        super();
    }
};
export class createProjectModel {
    ProjectId? = '';
    Description? = '';
    Name = '';
    StartDate? = new Date();
    EndDate? = new Date();
    IsBillable? = true;
    AmountPerSelectedFrequency? = 0;
    ExpectedProjectValue? = 0;
    CurrencySymbol?: string = '';
    AmountFrequency?: string = 'Hourly';
    ProjectStatus? = 'Active';
    Summary? = '';
    UploadFile? = [];
    ExternalMembersEmails? = [];
    Members? = [];
    Tags? = [];
    Clients? = []
};

export class ProjectReportModel extends BaseModel {
    ProjectName = '';
    StartDate = new Date();
    EndDate = new Date();
    Status = '';
    Amount = 0;
    IsBillable = true;
    ProjectAnalytics: any = {}
    
    Members = [];
    TeamMembers = [];
    ProjectFilesUrls = [];
    totalTimeTracked = "00:00:00";
    Description = "";
    SprintSummary = [];
};

