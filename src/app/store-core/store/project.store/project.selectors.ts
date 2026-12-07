// NGRX
import { createSelector } from '@ngrx/store';
import { getProjectState, selectAll, selectEntities, selectIds, selectTotal } from './project.reducer';

export const selectLoadingStatus = createSelector(
    getProjectState,
    projectState => projectState.isLoading
);

export const selectError = createSelector(
    getProjectState,
    projectState => projectState.hasError
);

export const selectProjectById = (id: string) => createSelector(
    getProjectState,
    projectState => projectState.entities[id]
);
  
export const selectLatestProject = createSelector(
    getProjectState,
    projectState => projectState.entities[projectState.ids[0]]
);
  
export const selectTotalCount = createSelector(
    getProjectState,
    projectState => projectState.totalCount
);

export const selectProjectsById = (ids: string[]) => createSelector(
    getProjectState,
    projectState => ids.map(id => projectState.entities[id])
);
    
export const selectProjectIds = createSelector(getProjectState, selectIds );

export const selectProjectEntities = createSelector(getProjectState, selectEntities ); 
 
export const selectAllProjects = createSelector(getProjectState, selectAll );

export const selectProjectTotal = createSelector(getProjectState, selectTotal );
