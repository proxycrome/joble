import { EntityMap, EntityMapOne, Predicate, Update } from "@ngrx/entity";
import { Action, createAction, props } from "@ngrx/store";
import { QueryParamsModel } from "src/app/suite/features/shared/models/base/query-param.model";
import { QueryResultsModel } from "src/app/suite/features/shared/models/base/query-results.modet";
import { ProjectReportModel } from 'src/app/suite/features/shared/models/project/project.model'

export const fetchProjectReports = createAction('[ProjectReport/API] Fetch ProjectReports');

export const fetchProjectReportsSuccess = createAction('[ProjectReport/API] Fetch ProjectReports Success', props<{ result: ProjectReportModel[] }>());

export const fetchProjectReportsFailure = createAction('[ProjectReport/API] Fetch ProjectReports Failed', props<{ err: any }>());

export const fetchProjectReportsByProjectId = createAction('[ProjectReport/API] Fetch ProjectReports By Project ID', props<{ projectId: string }>());

export const fetchProjectReportsByProjectIdSuccess = createAction('[ProjectReport/API] Fetch ProjectReports By Project ID Success', props<{ result: ProjectReportModel }>());

export const fetchProjectReportsByProjectIdFailure = createAction('[ProjectReport/API] Fetch ProjectReports By Project ID Failed', props<{ err: any }>());

// export const addProjectReport = createAction('[ProjectReport/API] Add ProjectReport', props<{ sprint: createProjectReportModel, projectId: string }>());

// export const addProjectReportSuccess = createAction('[ProjectReport/API] Add ProjectReport Success', props<{ sprint: ProjectReportModel }>());

// export const addProjectReportFailure = createAction('[ProjectReport/API] Add ProjectReport Failed', props<{ err: any }>());

export const updateProjectReport = createAction('[ProjectReport/API] Update ProjectReport', props<{ update: Update<ProjectReportModel> }>());

export const updateProjectReports = createAction('[ProjectReport/API] Update Multiple ProjectReport', props<{ updates: Update<ProjectReportModel>[] }>());

export const updateProjectReportSuccess = createAction('[ProjectReport/API] Update ProjectReport Success');

export const updateProjectReportFailure = createAction('[ProjectReport/API] Update ProjectReport Failed', props<{ err: any }>());

export const removeProjectReport = createAction('[ProjectReport/API] Remove ProjectReport', props<{ id: string }>());

export const removeProjectReportSuccess = createAction('[ProjectReport/API] Remove ProjectReport Success', props<{ success: boolean, message: string}>());

export const removeProjectReportFailure = createAction('[ProjectReport/API] Remove ProjectReport Failed', props<{ err: any }>());

export const removeProjectReports = createAction('[ProjectReport/API] Remove Multiple ProjectReport', props<{ ids: string[] }>());

export const mapProjectReport = createAction('[ProjectReport/API] Map ProjectReport', props<{ entityMap: EntityMapOne<ProjectReportModel> }>());

export const mapProjectReports = createAction('[ProjectReport/API] Map ProjectReports', props<{ entityMap: EntityMap<ProjectReportModel> }>());

export const deleteProjectReportsByPredicate = createAction('[ProjectReport/API] Delete ProjectReports By Predicate', props<{ predicate: Predicate<ProjectReportModel> }>());

export const clearProjectReports = createAction('[ProjectReport/API] Clear ProjectReport');

export const fetchProjectReportTags = createAction('[ProjectReport/API] Fetch ProjectReports Tags', props<{ TenantId: string }>());

export const fetchProjectReportTagsSuccess = createAction('[ProjectReport/API] Fetch ProjectReports Tags Success', props<{ tags: [] }>());

export const fetchProjectReportTagsFailure = createAction('[ProjectReport/API] Fetch ProjectReports Tags Failed', props<{ err: any }>());

export const createProjectReportTag = createAction('[ProjectReport/API] Create ProjectReport Tag', props<{ TagName: string, TenantId: string }>());

export const createProjectReportTagSuccess = createAction('[ProjectReport/API] Create ProjectReport Tag Success', props<{ tag: ProjectReportModel }>());

export const createProjectReportTagFailure = createAction('[ProjectReport/API] Create ProjectReport Tag Failed', props<{ err: any }>());