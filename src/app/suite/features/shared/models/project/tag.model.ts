import { TimeSheet } from "./timesheet.model";

export class SprintTag {
        Id = '';
        TagName = '';
        SprintMgmt_SprintId = '';
        SprintMgmt_TodoId = null;
        sprintMgmt_Todo = null;
        TimeSheetId = null;
        TimeSheet: TimeSheet = new TimeSheet; 
}