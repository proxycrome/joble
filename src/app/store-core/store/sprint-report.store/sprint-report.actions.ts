import { EntityMap, EntityMapOne, Predicate, Update } from "@ngrx/entity";
import { Action, createAction, props } from "@ngrx/store";
import { QueryParamsModel } from "src/app/suite/features/shared/models/base/query-param.model";
import { QueryResultsModel } from "src/app/suite/features/shared/models/base/query-results.modet";
import { SprintReportModel } from 'src/app/suite/features/shared/models/project/sprint.model'

export const fetchSprintReports = createAction('[SprintReport/API] Fetch SprintReports');

export const fetchSprintReportsSuccess = createAction('[SprintReport/API] Fetch SprintReports Success', props<{ result: SprintReportModel[] }>());

export const fetchSprintReportsFailure = createAction('[SprintReport/API] Fetch SprintReports Failed', props<{ err: any }>());

export const fetchSprintReportsBySprintId = createAction('[SprintReport/API] Fetch SprintReports By Project ID', props<{ sprintId: string }>());

export const fetchSprintReportsBySprintIdSuccess = createAction('[SprintReport/API] Fetch SprintReports By Project ID Success', props<{ result: SprintReportModel }>());

export const fetchSprintReportsBySprintIdFailure = createAction('[SprintReport/API] Fetch SprintReports By Project ID Failed', props<{ err: any }>());

// export const addSprintReport = createAction('[SprintReport/API] Add SprintReport', props<{ sprint: createSprintReportModel, projectId: string }>());

// export const addSprintReportSuccess = createAction('[SprintReport/API] Add SprintReport Success', props<{ sprint: SprintReportModel }>());

// export const addSprintReportFailure = createAction('[SprintReport/API] Add SprintReport Failed', props<{ err: any }>());

export const updateSprintReport = createAction('[SprintReport/API] Update SprintReport', props<{ update: Update<SprintReportModel> }>());

export const updateSprintReports = createAction('[SprintReport/API] Update Multiple SprintReport', props<{ updates: Update<SprintReportModel>[] }>());

export const updateSprintReportSuccess = createAction('[SprintReport/API] Update SprintReport Success');

export const updateSprintReportFailure = createAction('[SprintReport/API] Update SprintReport Failed', props<{ err: any }>());

export const removeSprintReport = createAction('[SprintReport/API] Remove SprintReport', props<{ id: string }>());

export const removeSprintReportSuccess = createAction('[SprintReport/API] Remove SprintReport Success', props<{ success: boolean, message: string}>());

export const removeSprintReportFailure = createAction('[SprintReport/API] Remove SprintReport Failed', props<{ err: any }>());

export const removeSprintReports = createAction('[SprintReport/API] Remove Multiple SprintReport', props<{ ids: string[] }>());

export const mapSprintReport = createAction('[SprintReport/API] Map SprintReport', props<{ entityMap: EntityMapOne<SprintReportModel> }>());

export const mapSprintReports = createAction('[SprintReport/API] Map SprintReports', props<{ entityMap: EntityMap<SprintReportModel> }>());

export const deleteSprintReportsByPredicate = createAction('[SprintReport/API] Delete SprintReports By Predicate', props<{ predicate: Predicate<SprintReportModel> }>());

export const clearSprintReports = createAction('[SprintReport/API] Clear SprintReport');

export const fetchSprintReportTags = createAction('[SprintReport/API] Fetch SprintReports Tags', props<{ TenantId: string }>());

export const fetchSprintReportTagsSuccess = createAction('[SprintReport/API] Fetch SprintReports Tags Success', props<{ tags: [] }>());

export const fetchSprintReportTagsFailure = createAction('[SprintReport/API] Fetch SprintReports Tags Failed', props<{ err: any }>());

export const createSprintReportTag = createAction('[SprintReport/API] Create SprintReport Tag', props<{ TagName: string, TenantId: string }>());

export const createSprintReportTagSuccess = createAction('[SprintReport/API] Create SprintReport Tag Success', props<{ tag: SprintReportModel }>());

export const createSprintReportTagFailure = createAction('[SprintReport/API] Create SprintReport Tag Failed', props<{ err: any }>());