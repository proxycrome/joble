
import { EntityMap, EntityMapOne, Predicate, Update } from "@ngrx/entity";
import { Action, createAction, props } from "@ngrx/store";
import { ITimeSheet } from "src/app/suite/features/product-packages/features/job-project/pages/timesheet-log-page/timesheet-log-page.component";
import { QueryParamsModel } from "src/app/suite/features/shared/models/base/query-param.model";
import { QueryResultsModel } from "src/app/suite/features/shared/models/base/query-results.modet";
import { createTimeSheet, TimeSheet } from 'src/app/suite/features/shared/models/project/timesheet.model'

export const fetchTimeSheets = createAction('[TimeSheet/API] Fetch TimeSheets', props<{ page: QueryParamsModel }>());

export const fetchTimeSheetsByProjectId = createAction('[TimeSheet/API] Fetch TimeSheets By Project ID', props<{ page: QueryParamsModel, projectIds: string[], data: any, isArchived: boolean}>());

export const fetchTimeSheetsByProject = createAction('[TimeSheet/API] Fetch TimeSheets By Project', props<{ page: QueryParamsModel}>());

export const fetchTimeSheetsByProjectSuccess = createAction('[TimeSheet/API] Fetch TimeSheets By Project Success', props<{result : any}>());

export const fetchTimeSheetsByProjectFailure = createAction('[TimeSheet/API] Fetch TimeSheets By Project', props<{ err: any}>());
// export const fetchTimeSheets = createAction('[TimeSheet/API] Fetch TimeSheets');

export const fetchTimeSheetsSuccess = createAction('[TimeSheet/API] Fetch TimeSheets Success', props<{ result: ITimeSheet }>());

export const fetchTimeSheetsFailure = createAction('[TimeSheet/API] Fetch TimeSheets Failed', props<{ err: any }>());

export const fetchTimesheetStats = createAction('[TimeSheet/API] Fetch TimeSheet Stats', props<{ page: QueryParamsModel, projectIds: string[], data: any}>());

export const fetchTimesheetStatsSuccess = createAction('[TimeSheet/API] Fetch TimeSheet Stats Success', props<{ result: any }>());

export const fetchTimesheetStatsFailure = createAction('[TimeSheet/API] Fetch TimeSheet Stats Failed', props<{ err: any }>());

export const addTimeSheet = createAction('[TimeSheet/API] Add TimeSheet', props<{ timesheet: createTimeSheet }>());

export const addTimeSheetSuccess = createAction('[TimeSheet/API] Add TimeSheet Success', props<{ timesheet: TimeSheet }>());

export const addTimeSheetFailure = createAction('[TimeSheet/API] Add TimeSheet Failed', props<{ err: any }>());

export const fetchTimeSheetDashboardData = createAction('[TimeSheet/API] Fetch TimeSheet Dashboard Data', props<{ filters: any }>());

export const fetchTimeSheetDashboardDataSuccess = createAction('[TimeSheet/API] Fetch TimeSheet Dashboard Data Success', props<{ result: any }>());

export const fetchTimeSheetDashboardDataFailure = createAction('[TimeSheet/API] Fetch TimeSheet Dashboard Data Failed', props<{ err: any }>());

export const updateRecordedTimeForTodo = createAction('[TimeSheet/API] Update Recorded Time', props<{ todoId: string, time: string }>());

export const updateRecordedTimeForTodoSuccess = createAction('[TimeSheet/API] Update Recorded Time Success');

export const updateRecordedTimeForTodoFailure = createAction('[TimeSheet/API] Update Recorded Time Failed', props<{ err: any }>());

export const archiveTodo = createAction('[TimeSheet/API] Archive Todos', props<{ todoIds: string[] }>());

export const archiveTodoSuccess = createAction('[TimeSheet/API] Archive Todos Success');

export const archiveTodoFailure = createAction('[TimeSheet/API] Archive Todos Failed', props<{ err: any }>());

export const topRecentActivities = createAction('[TimeSheet/API] Fetch Recent Activities', props<{ numberOfActivities: number }>());

export const topRecentActivitiesSuccess = createAction('[TimeSheet/API] Fetch Recent Activities Success',  props<{ result: any }>());

export const topRecentActivitiesFailure = createAction('[TimeSheet/API] Fetch Recent Activities Failed', props<{ err: any }>());

export const unarchiveTodo = createAction('[TimeSheet/API] Unarchive Todos', props<{ todoIds: string[] }>());

export const unarchiveTodoSuccess = createAction('[TimeSheet/API] Unarchive Todos Success');

export const unarchiveTodoFailure = createAction('[TimeSheet/API] Unarchive Todos Failed', props<{ err: any }>());

export const lockMultipleTodos = createAction('[TimeSheet/API] Lock Multiple Todos', props<{ todoIds: string[] }>());

export const lockMultipleTodosSuccess = createAction('[TimeSheet/API] Lock Multiple Todos Success');

export const lockMultipleTodosFailure = createAction('[TimeSheet/API] Lock Multiple Todos Failed', props<{ err: any }>());

export const updateTodoMetadata = createAction('[TimeSheet/API] Update Todo Metadata', props<{ todoId: string, metadata: any }>());

export const updateTodoMetadataSuccess = createAction('[TimeSheet/API] Update Todo Metadata Success');

export const updateTodoMetadataFailure = createAction('[TimeSheet/API] Update Todo Metadata Failed', props<{ err: any }>());

export const updateTimeSheet = createAction('[TimeSheet/API] Update TimeSheet', props<{ update: Update<TimeSheet>, timesheetId: string }>());

export const updateTimeSheets = createAction('[TimeSheet/API] Update Multiple TimeSheet', props<{ updates: Update<TimeSheet>[] }>());

export const updateTimeSheetSuccess = createAction('[TimeSheet/API] Update TimeSheet Success');

export const updateTimeSheetFailure = createAction('[TimeSheet/API] Update TimeSheet Failed', props<{ err: any }>());

export const removeTimeSheet = createAction('[TimeSheet/API] Remove TimeSheet', props<{ id: string }>());

export const removeTimeSheetSuccess = createAction('[TimeSheet/API] Remove TimeSheet Success', props<{ success: boolean, message: string}>());

export const removeTimeSheetFailure = createAction('[TimeSheet/API] Remove TimeSheet Failed', props<{ err: any }>());

export const removeTimeSheets = createAction('[TimeSheet/API] Remove Multiple TimeSheet', props<{ ids: string[] }>());

export const mapTimeSheet = createAction('[TimeSheet/API] Map TimeSheet', props<{ entityMap: EntityMapOne<TimeSheet> }>());

export const mapTimeSheets = createAction('[TimeSheet/API] Map TimeSheets', props<{ entityMap: EntityMap<TimeSheet> }>());

export const deleteTimeSheetsByPredicate = createAction('[TimeSheet/API] Delete TimeSheets By Predicate', props<{ predicate: Predicate<TimeSheet> }>());

export const clearTimeSheets = createAction('[TimeSheet/API] Clear TimeSheet');

export const timeSheetSearch = createAction('[TimeSheet/API] Global Search', props<{ searchTerm: string }>());

export const timeSheetSearchResults = createAction('[TimeSheet/API] Global Search Results', props<{ result: any }>());