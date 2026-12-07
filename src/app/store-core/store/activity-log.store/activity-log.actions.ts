import { EntityMap, EntityMapOne, Predicate, Update } from "@ngrx/entity";
import { Action, createAction, props } from "@ngrx/store";
import { QueryParamsModel } from "src/app/suite/features/shared/models/base/query-param.model";
import { QueryResultsModel } from "src/app/suite/features/shared/models/base/query-results.modet";
import { ActivityLogModel } from 'src/app/suite/features/shared/models/logs/activity-log.model'

export const fetchActivityLogs = createAction('[ActivityLog/API] Fetch ActivityLogs', props<{activityFilters: any}>());

export const fetchActivityLogsSuccess = createAction('[ActivityLog/API] Fetch ActivityLogs Success', props<{ result: ActivityLogModel[] }>());

export const fetchActivityLogsFailure = createAction('[ActivityLog/API] Fetch ActivityLogs Failed', props<{ err: any }>());

// export const addActivityLog = createAction('[ActivityLog/API] Add ActivityLog', props<{ sprint: createActivityLogModel, projectId: string }>());

// export const addActivityLogSuccess = createAction('[ActivityLog/API] Add ActivityLog Success', props<{ sprint: ActivityLogModel }>());

// export const addActivityLogFailure = createAction('[ActivityLog/API] Add ActivityLog Failed', props<{ err: any }>());

export const activityLogSettings = createAction('[ActivityLog/API] Activity Log Settings', props<{ setting: any }>());

export const activityLogSettingsSuccess = createAction('[ActivityLog/API] Activity Log Settings Success');

export const activityLogSettingsFailure = createAction('[ActivityLog/API] Activity Log Settings Failed', props<{ err: any }>());

export const activityLogSettingsPerTeam = createAction('[ActivityLog/API] Activity Log Settings Per Team', props<{ setting: any }>());

export const activityLogSettingsPerTeamSuccess = createAction('[ActivityLog/API] Activity Log Settings Per Team Success');

export const activityLogSettingsPerTeamFailure = createAction('[ActivityLog/API] Activity Log Settings Per Team Failed', props<{ err: any }>());

export const updateActivityLog = createAction('[ActivityLog/API] Update ActivityLog', props<{ update: Update<ActivityLogModel> }>());

export const updateActivityLogs = createAction('[ActivityLog/API] Update Multiple ActivityLog', props<{ updates: Update<ActivityLogModel>[] }>());

export const updateActivityLogSuccess = createAction('[ActivityLog/API] Update ActivityLog Success');

export const updateActivityLogFailure = createAction('[ActivityLog/API] Update ActivityLog Failed', props<{ err: any }>());

export const removeActivityLog = createAction('[ActivityLog/API] Remove ActivityLog', props<{ id: string }>());

export const removeActivityLogSuccess = createAction('[ActivityLog/API] Remove ActivityLog Success', props<{ success: boolean, message: string}>());

export const removeActivityLogFailure = createAction('[ActivityLog/API] Remove ActivityLog Failed', props<{ err: any }>());

export const removeActivityLogs = createAction('[ActivityLog/API] Remove Multiple ActivityLog', props<{ ids: string[] }>());

export const mapActivityLog = createAction('[ActivityLog/API] Map ActivityLog', props<{ entityMap: EntityMapOne<ActivityLogModel> }>());

export const mapActivityLogs = createAction('[ActivityLog/API] Map ActivityLogs', props<{ entityMap: EntityMap<ActivityLogModel> }>());

export const deleteActivityLogsByPredicate = createAction('[ActivityLog/API] Delete ActivityLogs By Predicate', props<{ predicate: Predicate<ActivityLogModel> }>());

export const clearActivityLogs = createAction('[ActivityLog/API] Clear ActivityLog');