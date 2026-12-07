
// NGRX
import { createFeatureSelector, createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter, Update } from '@ngrx/entity';
// Actions
import * as ProjectActions from './project.actions';
// Models
import { ProjectModel } from "src/app/suite/features/shared/models/project/project.model";


export interface ProjectState extends EntityState<ProjectModel> {
    isLoading: boolean;
    isDataLoaded: boolean;
    hasError: string | null;
    totalCount: number;
    pageSize: number;
    pageNumber: number;
}

export const adapter: EntityAdapter<ProjectModel> = createEntityAdapter<ProjectModel>({
    selectId: (project: ProjectModel) => project.Id
});

export const initialProjectState: ProjectState = adapter.getInitialState({
    isLoading: false,
    isDataLoaded: false,
    hasError: null,
    totalCount: 0,
    pageSize: 0,
    pageNumber: 0
});

export const projectReducer = createReducer(
    initialProjectState,
    // on(ProjectActions.fetchProjects, (state) => {
    //     return {...state, isLoading: true }
    // }),
    on(ProjectActions.fetchProjectsSuccess, (state, { result }) => {
        return adapter.addMany(result.items, 
            {...state, isLoading: false, isDataLoaded: true, hasError: null, 
                totalCount: result.totalCount, pageSize: result.pageSize, pageNumber: result.pageNumber   })
    }),
    on(ProjectActions.fetchProjectsFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(ProjectActions.addProject, (state) => {
        return {...state, isLoading: true }
    }),
    on(ProjectActions.addProjectSuccess, (state, { project }) => {
        return adapter.setAll([project ,...selectAll(state)], {...state, isLoading: false })
        return adapter.addOne(project, {...state, isLoading: false })
    }),
    on(ProjectActions.addProjectFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(ProjectActions.updateProject, (state, { update }) => {
        return adapter.updateOne(update, {...state, isLoading: true })
    }),
    on(ProjectActions.updateProjects, (state, { updates }) => {
        return adapter.updateMany(updates, {...state, isLoading: true })
    }),
    on(ProjectActions.updateProjectSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(ProjectActions.updateProjectFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(ProjectActions.removeProject, (state, { id }) => {
        return adapter.removeOne(id, state);
    }),
    on(ProjectActions.removeProjects, (state, { ids }) => {
        return adapter.removeMany(ids, state);
    }),
    on(ProjectActions.removeProjectSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(ProjectActions.mapProject, (state, { entityMap }) => {
        return adapter.mapOne(entityMap, state);
    }),
    on(ProjectActions.mapProjects, (state, { entityMap }) => {
        return adapter.map(entityMap, state);
    }),
    on(ProjectActions.clearProjects, (state ) => {
        return adapter.removeAll({...state});
    }),
);

export const getProjectState = createFeatureSelector<ProjectState>('project');

export const {
    selectAll,
    selectEntities,
    selectIds,
    selectTotal
} = adapter.getSelectors();