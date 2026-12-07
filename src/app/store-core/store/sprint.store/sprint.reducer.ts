
// NGRX
import { createFeatureSelector, createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter, Update } from '@ngrx/entity';
// Actions
import * as SprintActions from './sprint.actions';
// Models
import { SprintModel } from "src/app/suite/features/shared/models/project/sprint.model";


export interface SprintState extends EntityState<SprintModel> {
    isLoading: boolean;
    isDataLoaded: boolean;
    hasError: string | null;
    totalCount: number;
    pageSize: number;
    pageNumber: number;
}

export const adapter: EntityAdapter<SprintModel> = createEntityAdapter<SprintModel>({
    selectId: (sprint: SprintModel) => sprint.Id
});

export const initialSprintState: SprintState = adapter.getInitialState({
    isLoading: false,
    isDataLoaded: false,
    hasError: null,
    totalCount: 0,
    pageSize: 0,
    pageNumber: 0
});

export const sprintReducer = createReducer(
    initialSprintState,
    on(SprintActions.fetchSprints, (state) => {
        return {...state, isLoading: true }
    }),
    on(SprintActions.fetchSprintsSuccess, (state, { result }) => {
        return adapter.addMany(result.items, 
            {...state, isLoading: false, isDataLoaded: true, hasError: null, 
                totalCount: result.totalCount, pageSize: result.pageSize, pageNumber: result.pageNumber   })
    }),
    on(SprintActions.fetchSprintsByProjectIdSuccess, (state, { result }) => {
        return adapter.addMany(result.items, 
            {...state, isLoading: false, isDataLoaded: true, hasError: null, 
                totalCount: result.totalCount, pageSize: result.pageSize, pageNumber: result.pageNumber   })
    }),
    on(SprintActions.fetchSprintsFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(SprintActions.addSprint, (state) => {
        return {...state, isLoading: true }
    }),
    on(SprintActions.addSprintSuccess, (state, {sprint}) => {
        return adapter.setAll([sprint,...selectAll(state)], {...state, isLoading: false })
    }),
    on(SprintActions.addSprintFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(SprintActions.updateSprint, (state, { update }) => {
        return adapter.updateOne(update, {...state, isLoading: true })
    }),
    on(SprintActions.updateSprints, (state, { updates }) => {
        return adapter.updateMany(updates, {...state, isLoading: true })
    }),
    on(SprintActions.updateSprintSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(SprintActions.updateSprintFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(SprintActions.removeSprint, (state, { id }) => {
        return adapter.removeOne(id, state);
    }),
    on(SprintActions.removeSprints, (state, { ids }) => {
        return adapter.removeMany(ids, state);
    }),
    on(SprintActions.removeSprintSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(SprintActions.mapSprint, (state, { entityMap }) => {
        return adapter.mapOne(entityMap, state);
    }),
    on(SprintActions.mapSprints, (state, { entityMap }) => {
        return adapter.map(entityMap, state);
    }),
    on(SprintActions.clearSprints, (state ) => {
        return adapter.removeAll({...state});
    }),
);

export const getSprintState = createFeatureSelector<SprintState>('sprint');

export const {
    selectAll,
    selectEntities,
    selectIds,
    selectTotal
} = adapter.getSelectors();