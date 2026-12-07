
// NGRX
import { createFeatureSelector, createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter, Update } from '@ngrx/entity';
// Actions
import * as SprintReportActions from './sprint-report.actions';
// Models
import { SprintReportModel } from "src/app/suite/features/shared/models/project/sprint.model";


export interface SprintReportState extends EntityState<SprintReportModel> {
    isLoading: boolean;
    isDataLoaded: boolean;
    hasError: string | null;
    totalCount: number;
    pageSize: number;
    pageNumber: number;
}

export const adapter: EntityAdapter<SprintReportModel> = createEntityAdapter<SprintReportModel>({
    selectId: (sprint: SprintReportModel) => sprint.Id
});

export const initialSprintReportState: SprintReportState = adapter.getInitialState({
    isLoading: false,
    isDataLoaded: false,
    hasError: null,
    totalCount: 0,
    pageSize: 0,
    pageNumber: 0
});

export const sprintReportReducer = createReducer(
    initialSprintReportState,
    on(SprintReportActions.fetchSprintReports, (state) => {
        return {...state, isLoading: true }
    }),
    on(SprintReportActions.fetchSprintReportsSuccess, (state, { result }) => {
        return adapter.addMany(result, 
            {...state, isLoading: false, isDataLoaded: true, hasError: null  })
    }),
    // on(SprintReportActions.fetchSprintReportsBySprintIdSuccess, (state, { result }) => {
    //     return adapter.addMany(result, 
    //         {...state, isLoading: false, isDataLoaded: true, hasError: null  })
    // }),
    // on(SprintReportActions.fetchSprintReportsFailure, (state, { err }) => {
    //     return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    // }),
    // on(SprintReportActions.addSprintReport, (state) => {
    //     return {...state, isLoading: true }
    // }),
    // on(SprintReportActions.addSprintReportSuccess, (state, {sprint}) => {
    //     return adapter.setAll([sprint,...selectAll(state)], {...state, isLoading: false })
    // }),
    // on(SprintReportActions.addSprintReportFailure, (state, { err }) => {
    //     return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    // }),
    on(SprintReportActions.updateSprintReport, (state, { update }) => {
        return adapter.updateOne(update, {...state, isLoading: true })
    }),
    on(SprintReportActions.updateSprintReports, (state, { updates }) => {
        return adapter.updateMany(updates, {...state, isLoading: true })
    }),
    on(SprintReportActions.updateSprintReportSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(SprintReportActions.updateSprintReportFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(SprintReportActions.removeSprintReport, (state, { id }) => {
        return adapter.removeOne(id, state);
    }),
    on(SprintReportActions.removeSprintReports, (state, { ids }) => {
        return adapter.removeMany(ids, state);
    }),
    on(SprintReportActions.removeSprintReportSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(SprintReportActions.mapSprintReport, (state, { entityMap }) => {
        return adapter.mapOne(entityMap, state);
    }),
    on(SprintReportActions.mapSprintReports, (state, { entityMap }) => {
        return adapter.map(entityMap, state);
    }),
    on(SprintReportActions.clearSprintReports, (state ) => {
        return adapter.removeAll({...state});
    }),
);

export const getSprintReportState = createFeatureSelector<SprintReportState>('sprintReport');

export const {
    selectAll,
    selectEntities,
    selectIds,
    selectTotal
} = adapter.getSelectors();