import { BaseModel } from "../base/base.model";

export class ActivityLogModel  {
    Id: number = 1;
    eraseAcitivity: string = 'After7days';
    logActivity: boolean = true;
    logActivitySelections: string[] = []
}

export interface ShareActivity{
    UserIds: []
    AnyOneCanView: boolean
    EventCategories: []
    StartDate: Date
    EndDate: Date
  }