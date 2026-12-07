
// NGRX
import { createFeatureSelector, createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter, Update } from '@ngrx/entity';
// Actions
import * as ProjectReportActions from './project-report.actions';
// Models
import { ProjectReportModel } from "src/app/suite/features/shared/models/project/project.model";


export interface ProjectReportState extends EntityState<ProjectReportModel> {
    isLoading: boolean;
    isDataLoaded: boolean;
    hasError: string | null;
    totalCount: number;
    pageSize: number;
    pageNumber: number;
}

export const adapter: EntityAdapter<ProjectReportModel> = createEntityAdapter<ProjectReportModel>({
    selectId: (sprint: ProjectReportModel) => sprint.Id
});

export const initialProjectReportState: ProjectReportState = adapter.getInitialState({
    isLoading: false,
    isDataLoaded: false,
    hasError: null,
    totalCount: 0,
    pageSize: 0,
    pageNumber: 0
});

export const projectReportReducer = createReducer(
    initialProjectReportState,
    on(ProjectReportActions.fetchProjectReports, (state) => {
        return {...state, isLoading: true }
    }),
    on(ProjectReportActions.fetchProjectReportsSuccess, (state, { result }) => {
        return adapter.addMany(result, 
            {...state, isLoading: false, isDataLoaded: true, hasError: null  })
    }),
    // on(ProjectReportActions.fetchProjectReportsByProjectIdSuccess, (state, { result }) => {
    //     return adapter.addMany(result, 
    //         {...state, isLoading: false, isDataLoaded: true, hasError: null  })
    // }),
    // on(ProjectReportActions.fetchProjectReportsFailure, (state, { err }) => {
    //     return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    // }),
    // on(ProjectReportActions.addProjectReport, (state) => {
    //     return {...state, isLoading: true }
    // }),
    // on(ProjectReportActions.addProjectReportSuccess, (state, {sprint}) => {
    //     return adapter.setAll([sprint,...selectAll(state)], {...state, isLoading: false })
    // }),
    // on(ProjectReportActions.addProjectReportFailure, (state, { err }) => {
    //     return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    // }),
    on(ProjectReportActions.updateProjectReport, (state, { update }) => {
        return adapter.updateOne(update, {...state, isLoading: true })
    }),
    on(ProjectReportActions.updateProjectReports, (state, { updates }) => {
        return adapter.updateMany(updates, {...state, isLoading: true })
    }),
    on(ProjectReportActions.updateProjectReportSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(ProjectReportActions.updateProjectReportFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(ProjectReportActions.removeProjectReport, (state, { id }) => {
        return adapter.removeOne(id, state);
    }),
    on(ProjectReportActions.removeProjectReports, (state, { ids }) => {
        return adapter.removeMany(ids, state);
    }),
    on(ProjectReportActions.removeProjectReportSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(ProjectReportActions.mapProjectReport, (state, { entityMap }) => {
        return adapter.mapOne(entityMap, state);
    }),
    on(ProjectReportActions.mapProjectReports, (state, { entityMap }) => {
        return adapter.map(entityMap, state);
    }),
    on(ProjectReportActions.clearProjectReports, (state ) => {
        return adapter.removeAll({...state});
    }),
);

export const getProjectReportState = createFeatureSelector<ProjectReportState>('projectReport');

export const {
    selectAll,
    selectEntities,
    selectIds,
    selectTotal
} = adapter.getSelectors();