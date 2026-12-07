// NGRX
import { createSelector } from '@ngrx/store';
import { getTeamState, selectAll, selectEntities, selectIds, selectTotal } from './team.reducer';

export const selectLoadingStatus = createSelector(
    getTeamState,
    teamState => teamState.isLoading
);

export const selectError = createSelector(
    getTeamState,
    teamState => teamState.hasError
);

export const selectTeamById = (id: string) => createSelector(
    getTeamState,
    teamState => teamState.entities[id]
);
  
export const selectLatestTeam = createSelector(
    getTeamState,
    teamState => teamState.entities[teamState.ids[0]]
);
  
export const selectTotalCount = createSelector(
    getTeamState,
    teamState => teamState.totalCount
);

export const selectTeamPage = createSelector(
    getTeamState,
    teamState => teamState.pageNumber
);

export const selectTeamsById = (ids: string[]) => createSelector(
    getTeamState,
    teamState => ids.map(id => teamState.entities[id])
);
    
export const selectTeamIds = createSelector(getTeamState, selectIds );

export const selectTeamEntities = createSelector(getTeamState, selectEntities ); 
 
export const selectAllTeams = createSelector(getTeamState, selectAll );

export const selectTeamTotal = createSelector(getTeamState, selectTotal );
