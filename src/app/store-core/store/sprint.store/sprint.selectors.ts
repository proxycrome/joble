// NGRX
import { createSelector } from '@ngrx/store';
import { getSprintState, selectAll, selectEntities, selectIds, selectTotal } from './sprint.reducer';

export const selectLoadingStatus = createSelector(
    getSprintState,
    sprintState => sprintState.isLoading
);

export const selectError = createSelector(
    getSprintState,
    sprintState => sprintState.hasError
);

export const selectSprintById = (id: string) => createSelector(
    getSprintState,
    sprintState => sprintState.entities[id]
);

export const selectLatestSprint = createSelector(
    getSprintState,
    sprintState => sprintState.entities[sprintState.ids[0]]
);

export const selectTotalCount = createSelector(
    getSprintState,
    sprintState => sprintState.totalCount
);

export const selectSprintsById = (ids: string[]) => createSelector(
    getSprintState,
    sprintState => ids.map(id => sprintState.entities[id])
);

export const selectSprintIds = createSelector(getSprintState, selectIds);

export const selectSprintEntities = createSelector(getSprintState, selectEntities);

export const selectAllSprints = createSelector(getSprintState, selectAll);

export const selectSprintTotal = createSelector(getSprintState, selectTotal);
