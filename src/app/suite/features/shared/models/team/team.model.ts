import { BaseModel } from "../base/base.model";

export class TeamModel {
    Id: string = '';
    Name = '';
    CreatedBy: string = '';
    CreatedAt: Date = new Date();
    UpdatedAt: Date = new Date();
    UpdatedBy: string = '';
};

export class TeamResultModel {
    AdminCount: number = 0;
    Members: any[] = [];
    Team: TeamModel[] = [];
    TeamLeadCount: number = 0;
    TeamMemberCount: number = 0;
}

export class createTeamModel {
    Name = '';
    TeamMemberIds: string[] = [];
    // ExternalMembersEmails: string[] = [];
    UserId = "";
};

