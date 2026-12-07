import { EntityMap, EntityMapOne, Predicate, Update } from '@ngrx/entity';
import { Action, createAction, props } from '@ngrx/store';
import { QueryParamsModel } from 'src/app/suite/features/shared/models/base/query-param.model';
import { QueryResultsModel } from 'src/app/suite/features/shared/models/base/query-results.modet';
import {
  createTriggerModel,
  TriggerModel,
} from 'src/app/suite/features/shared/models/project/trigger.model';

export const fetchTriggers = createAction('[Trigger/API] Fetch Triggers');

export const fetchTriggersSuccess = createAction(
  '[Trigger/API] Fetch Triggers Success',
  props<{ result: QueryResultsModel }>()
);

export const fetchTriggersFailure = createAction(
  '[Trigger/API] Fetch Triggers Failed',
  props<{ err: any }>()
);

export const fetchTriggersByProjectId = createAction(
  '[Trigger/API] Fetch Triggers By Project ID',
  props<{ projectId: string }>()
);

export const fetchTriggersByProjectIdSuccess = createAction(
  '[Trigger/API] Fetch Triggers By Project ID Success',
  props<{ result: QueryResultsModel }>()
);

export const fetchTriggersByProjectIdFailure = createAction(
  '[Trigger/API] Fetch Triggers By Project ID Failed',
  props<{ err: any }>()
);

export const addTrigger = createAction(
  '[Trigger/API] Add Trigger',
  props<{ trigger: createTriggerModel }>()
);

export const addTriggerSuccess = createAction(
  '[Trigger/API] Add Trigger Success',
  props<{ trigger: TriggerModel }>()
);

export const addTriggerFailure = createAction(
  '[Trigger/API] Add Trigger Failed',
  props<{ err: any }>()
);

export const updateTriggerStatus = createAction(
  '[Trigger/API] Update Trigger Status',
  props<{ triggerId: string; status: string }>()
);

export const updateTriggerStatusSuccess = createAction(
  '[Trigger/API] Update Trigger Status Success'
);

export const updateTriggerStatusFailure = createAction(
  '[Trigger/API] Update Trigger Status Failed',
  props<{ err: any }>()
);

export const updateTrigger = createAction(
  '[Trigger/API] Update Trigger',
  props<{ update: Update<TriggerModel> }>()
);

export const updateTriggers = createAction(
  '[Trigger/API] Update Multiple Trigger',
  props<{ updates: Update<TriggerModel>[] }>()
);

export const updateTriggerSuccess = createAction(
  '[Trigger/API] Update Trigger Success'
);

export const updateTriggerFailure = createAction(
  '[Trigger/API] Update Trigger Failed',
  props<{ err: any }>()
);

export const removeTrigger = createAction(
  '[Trigger/API] Remove Trigger',
  props<{ id: string }>()
);

export const removeTriggerSuccess = createAction(
  '[Trigger/API] Remove Trigger Success',
  props<{ success: boolean; message: string }>()
);

export const removeTriggerFailure = createAction(
  '[Trigger/API] Remove Trigger Failed',
  props<{ err: any }>()
);

export const removeTriggers = createAction(
  '[Trigger/API] Remove Multiple Trigger',
  props<{ ids: string[] }>()
);

export const mapTrigger = createAction(
  '[Trigger/API] Map Trigger',
  props<{ entityMap: EntityMapOne<TriggerModel> }>()
);

export const mapTriggers = createAction(
  '[Trigger/API] Map Triggers',
  props<{ entityMap: EntityMap<TriggerModel> }>()
);

export const deleteTriggersByPredicate = createAction(
  '[Trigger/API] Delete Triggers By Predicate',
  props<{ predicate: Predicate<TriggerModel> }>()
);

export const clearTriggers = createAction('[Trigger/API] Clear Trigger');

export const fetchTriggerTags = createAction(
  '[Trigger/API] Fetch Triggers Tags',
  props<{ TenantId: string }>()
);

export const fetchTriggerTagsSuccess = createAction(
  '[Trigger/API] Fetch Triggers Tags Success',
  props<{ tags: [] }>()
);

export const fetchTriggerTagsFailure = createAction(
  '[Trigger/API] Fetch Triggers Tags Failed',
  props<{ err: any }>()
);

export const createTriggerTag = createAction(
  '[Trigger/API] Create Trigger Tag',
  props<{ TagName: string; TenantId: string }>()
);

export const createTriggerTagSuccess = createAction(
  '[Trigger/API] Create Trigger Tag Success',
  props<{ tag: TriggerModel }>()
);

export const createTriggerTagFailure = createAction(
  '[Trigger/API] Create Trigger Tag Failed',
  props<{ err: any }>()
);

export const fetchUserTriggers = createAction(
  '[Trigger/API] Fetch User Triggers',
  props<{ userId: string }>()
);

export const fetchUserTriggersSuccess = createAction(
  '[Trigger/API] Fetch User Triggers Success',
  props<{ triggers: TriggerModel[] }>()
);

export const fetchUserTriggersFailure = createAction(
  '[Trigger/API] Fetch User Triggers Failed',
  props<{ err: any }>()
);
