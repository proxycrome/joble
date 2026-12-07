import { EntityMap, EntityMapOne, Predicate, Update } from "@ngrx/entity";
import { Action, createAction, props } from "@ngrx/store";
import { QueryParamsModel } from "src/app/suite/features/shared/models/base/query-param.model";
import { QueryResultsModel } from "src/app/suite/features/shared/models/base/query-results.modet";
import { createSprintModel, SprintModel } from 'src/app/suite/features/shared/models/project/sprint.model'

export const fetchSprints = createAction('[Sprint/API] Fetch Sprints', props<{ page: QueryParamsModel }>());

export const fetchSprintsSuccess = createAction('[Sprint/API] Fetch Sprints Success', props<{ result: QueryResultsModel }>());

export const fetchSprintsFailure = createAction('[Sprint/API] Fetch Sprints Failed', props<{ err: any }>());

export const fetchSprintsByProjectId = createAction('[Sprint/API] Fetch Sprints By Project ID', props<{ projectId: string }>());

export const fetchSprintsByProjectIdSuccess = createAction('[Sprint/API] Fetch Sprints By Project ID Success', props<{ result: QueryResultsModel }>());

export const fetchSprintsByProjectIdFailure = createAction('[Sprint/API] Fetch Sprints By Project ID Failed', props<{ err: any }>());

export const addSprint = createAction('[Sprint/API] Add Sprint', props<{ sprint: createSprintModel, projectId: string }>());

export const addSprintSuccess = createAction('[Sprint/API] Add Sprint Success', props<{ sprint: SprintModel }>());

export const addSprintFailure = createAction('[Sprint/API] Add Sprint Failed', props<{ err: any }>());

export const updateSprintStatus = createAction('[Sprint/API] Update Sprint Status', props<{ sprintId: string, status: any }>());

export const updateSprintStatusSuccess = createAction('[Sprint/API] Update Sprint Status Success');

export const updateSprintStatusFailure = createAction('[Sprint/API] Update Sprint Status Failed', props<{ err: any }>());

export const updateSprint = createAction('[Sprint/API] Update Sprint', props<{ update: Update<SprintModel> }>());

export const updateSprints = createAction('[Sprint/API] Update Multiple Sprint', props<{ updates: Update<SprintModel>[] }>());

export const updateSprintSuccess = createAction('[Sprint/API] Update Sprint Success');

export const updateSprintFailure = createAction('[Sprint/API] Update Sprint Failed', props<{ err: any }>());

export const removeSprint = createAction('[Sprint/API] Remove Sprint', props<{ id: string }>());

export const removeSprintSuccess = createAction('[Sprint/API] Remove Sprint Success', props<{ success: boolean, message: string}>());

export const removeSprintFailure = createAction('[Sprint/API] Remove Sprint Failed', props<{ err: any }>());

export const removeSprints = createAction('[Sprint/API] Remove Multiple Sprint', props<{ ids: string[] }>());

export const mapSprint = createAction('[Sprint/API] Map Sprint', props<{ entityMap: EntityMapOne<SprintModel> }>());

export const mapSprints = createAction('[Sprint/API] Map Sprints', props<{ entityMap: EntityMap<SprintModel> }>());

export const deleteSprintsByPredicate = createAction('[Sprint/API] Delete Sprints By Predicate', props<{ predicate: Predicate<SprintModel> }>());

export const clearSprints = createAction('[Sprint/API] Clear Sprint');

export const fetchSprintTags = createAction('[Sprint/API] Fetch Sprints Tags', props<{ TenantId: string }>());

export const fetchSprintTagsSuccess = createAction('[Sprint/API] Fetch Sprints Tags Success', props<{ tags: [] }>());

export const fetchSprintTagsFailure = createAction('[Sprint/API] Fetch Sprints Tags Failed', props<{ err: any }>());

export const createSprintTag = createAction('[Sprint/API] Create Sprint Tag', props<{ TagName: string, TenantId: string, UserId: string }>());

export const createSprintTagSuccess = createAction('[Sprint/API] Create Sprint Tag Success', props<{ tag: SprintModel }>());

export const createSprintTagFailure = createAction('[Sprint/API] Create Sprint Tag Failed', props<{ err: any }>());