// NGRX
import { createFeatureSelector, createReducer, on } from '@ngrx/store';
import {
  EntityState,
  EntityAdapter,
  createEntityAdapter,
  Update,
} from '@ngrx/entity';
// Actions
import * as TriggerActions from './trigger.actions';
// Models
import { TriggerModel } from 'src/app/suite/features/shared/models/project/trigger.model';

export interface TriggerState extends EntityState<TriggerModel> {
  isLoading: boolean;
  isDataLoaded: boolean;
  hasError: string | null;
  totalCount: number;
  pageSize: number;
  pageNumber: number;
}

export const adapter: EntityAdapter<TriggerModel> =
  createEntityAdapter<TriggerModel>({
    selectId: (trigger: TriggerModel) => trigger.Id,
  });

export const initialTriggerState: TriggerState = adapter.getInitialState({
  isLoading: false,
  isDataLoaded: false,
  hasError: null,
  totalCount: 0,
  pageSize: 0,
  pageNumber: 0,
});

export const triggerReducer = createReducer(
  initialTriggerState,
  on(TriggerActions.fetchTriggers, (state) => {
    return { ...state, isLoading: true };
  }),
  on(TriggerActions.fetchTriggersSuccess, (state, { result }) => {
    return adapter.addMany(result.items, {
      ...state,
      isLoading: false,
      isDataLoaded: true,
      hasError: null,
      totalCount: result.totalCount,
      pageSize: result.pageSize,
      pageNumber: result.pageNumber,
    });
  }),
  on(TriggerActions.fetchTriggersByProjectIdSuccess, (state, { result }) => {
    return adapter.addMany(result.items, {
      ...state,
      isLoading: false,
      isDataLoaded: true,
      hasError: null,
      totalCount: result.totalCount,
      pageSize: result.pageSize,
      pageNumber: result.pageNumber,
    });
  }),
  on(TriggerActions.fetchTriggersFailure, (state, { err }) => {
    return { ...state, isLoading: false, isDataLoaded: false, hasError: err };
  }),
  on(TriggerActions.addTrigger, (state) => {
    return { ...state, isLoading: true };
  }),
  on(TriggerActions.addTriggerSuccess, (state, { trigger }) => {
    return adapter.setAll([trigger, ...selectAll(state)], {
      ...state,
      isLoading: false,
    });
  }),
  on(TriggerActions.addTriggerFailure, (state, { err }) => {
    return { ...state, isLoading: false, isDataLoaded: false, hasError: err };
  }),
  on(TriggerActions.updateTrigger, (state, { update }) => {
    return adapter.updateOne(update, { ...state, isLoading: true });
  }),
  on(TriggerActions.updateTriggers, (state, { updates }) => {
    return adapter.updateMany(updates, { ...state, isLoading: true });
  }),
  on(TriggerActions.updateTriggerSuccess, (state) => {
    return { ...state, isLoading: false, hasError: null };
  }),
  on(TriggerActions.updateTriggerFailure, (state, { err }) => {
    return { ...state, isLoading: false, isDataLoaded: false, hasError: err };
  }),
  on(TriggerActions.removeTrigger, (state, { id }) => {
    return adapter.removeOne(id, state);
  }),
  on(TriggerActions.removeTriggers, (state, { ids }) => {
    return adapter.removeMany(ids, state);
  }),
  on(TriggerActions.removeTriggerSuccess, (state) => {
    return { ...state, isLoading: false, hasError: null };
  }),
  on(TriggerActions.mapTrigger, (state, { entityMap }) => {
    return adapter.mapOne(entityMap, state);
  }),
  on(TriggerActions.mapTriggers, (state, { entityMap }) => {
    return adapter.map(entityMap, state);
  }),
  on(TriggerActions.clearTriggers, (state) => {
    return adapter.removeAll({ ...state });
  }),

  on(TriggerActions.fetchUserTriggers, (state) => {
    return { ...state, isLoading: true };
  }),
  on(TriggerActions.fetchUserTriggersSuccess, (state, { triggers }) => {
    return adapter.addMany(triggers, {
      ...state,
      isLoading: false,
      isDataLoaded: true,
      hasError: null,
    });
  }),
  on(TriggerActions.fetchUserTriggersFailure, (state, { err }) => {
    return {
      ...state,
      isLoading: false,
      hasError: err,
    };
  })
);

export const getTriggerState = createFeatureSelector<TriggerState>('trigger');

export const { selectAll, selectEntities, selectIds, selectTotal } =
  adapter.getSelectors();
