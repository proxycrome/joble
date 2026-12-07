
// NGRX
import { createFeatureSelector, createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter, Update } from '@ngrx/entity';
// Actions
import * as ActivityLogActions from './activity-log.actions';
// Models
import { ActivityLogModel } from "src/app/suite/features/shared/models/logs/activity-log.model";


export interface ActivityLogState extends EntityState<ActivityLogModel> {
    isLoading: boolean;
    isDataLoaded: boolean;
    hasError: string | null;
    totalCount: number;
    pageSize: number;
    pageNumber: number;
}

export const adapter: EntityAdapter<ActivityLogModel> = createEntityAdapter<ActivityLogModel>({
    selectId: (activity: ActivityLogModel) => activity.Id
});

export const initialActivityLogState: ActivityLogState = adapter.getInitialState({
    isLoading: false,
    isDataLoaded: false,
    hasError: null,
    totalCount: 0,
    pageSize: 0,
    pageNumber: 0
});

export const activityLogReducer = createReducer(
    initialActivityLogState,
    on(ActivityLogActions.fetchActivityLogs, (state) => {
        return {...state, isLoading: true }
    }),
    // on(ActivityLogActions.fetchActivityLogsSuccess, (state, { result }) => {
    //     return adapter.addMany(result, 
    //         {...state, isLoading: false, isDataLoaded: true, hasError: null  })
    // }),
    // on(ActivityLogActions.fetchActivityLogsByProjectIdSuccess, (state, { result }) => {
    //     return adapter.addMany(result, 
    //         {...state, isLoading: false, isDataLoaded: true, hasError: null  })
    // }),
    // on(ActivityLogActions.fetchActivityLogsFailure, (state, { err }) => {
    //     return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    // }),
    // on(ActivityLogActions.addActivityLog, (state) => {
    //     return {...state, isLoading: true }
    // }),
    // on(ActivityLogActions.addActivityLogSuccess, (state, {sprint}) => {
    //     return adapter.setAll([sprint,...selectAll(state)], {...state, isLoading: false })
    // }),
    // on(ActivityLogActions.addActivityLogFailure, (state, { err }) => {
    //     return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    // }),
    on(ActivityLogActions.updateActivityLog, (state, { update }) => {
        return adapter.updateOne(update, {...state, isLoading: true })
    }),
    on(ActivityLogActions.updateActivityLogs, (state, { updates }) => {
        return adapter.updateMany(updates, {...state, isLoading: true })
    }),
    on(ActivityLogActions.updateActivityLogSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(ActivityLogActions.updateActivityLogFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(ActivityLogActions.removeActivityLog, (state, { id }) => {
        return adapter.removeOne(id, state);
    }),
    on(ActivityLogActions.removeActivityLogs, (state, { ids }) => {
        return adapter.removeMany(ids, state);
    }),
    on(ActivityLogActions.removeActivityLogSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(ActivityLogActions.mapActivityLog, (state, { entityMap }) => {
        return adapter.mapOne(entityMap, state);
    }),
    on(ActivityLogActions.mapActivityLogs, (state, { entityMap }) => {
        return adapter.map(entityMap, state);
    }),
    on(ActivityLogActions.clearActivityLogs, (state ) => {
        return adapter.removeAll({...state});
    }),
);

export const getActivityLogState = createFeatureSelector<ActivityLogState>('activityLog');

export const {
    selectAll,
    selectEntities,
    selectIds,
    selectTotal
} = adapter.getSelectors();