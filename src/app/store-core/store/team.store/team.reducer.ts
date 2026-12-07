
// NGRX
import { createFeatureSelector, createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter, Update } from '@ngrx/entity';
// Actions
import * as TeamActions from './team.actions';
// Models
import { TeamModel } from "src/app/suite/features/shared/models/team/team.model";


export interface TeamState extends EntityState<TeamModel> {
    isLoading: boolean;
    isDataLoaded: boolean;
    hasError: string | null;
    totalCount: number;
    pageSize: number;
    pageNumber: number;
}

export const adapter: EntityAdapter<TeamModel> = createEntityAdapter<TeamModel>({
    selectId: (team: TeamModel) => team.Id
});

export const initialTeamState: TeamState = adapter.getInitialState({
    isLoading: false,
    isDataLoaded: false,
    hasError: null,
    totalCount: 0,
    pageSize: 0,
    pageNumber: 0
});

export const teamReducer = createReducer(
    initialTeamState,
    on(TeamActions.fetchTeams, (state) => {
        return {...state, isLoading: true }
    }),
    on(TeamActions.fetchTeamsSuccess, (state, { result }) => {
        return adapter.addMany(result, 
            {...state, isLoading: false, isDataLoaded: true, hasError: null  })
    }),
    on(TeamActions.fetchTeamsFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(TeamActions.addTeam, (state) => {
        return {...state, isLoading: true }
    }),
    on(TeamActions.addTeamSuccess, (state, {team}) => {
        return adapter.setAll([team,...selectAll(state)], {...state, isLoading: false })
    }),
    on(TeamActions.addTeamFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(TeamActions.updateTeam, (state, { update }) => {
        return adapter.updateOne(update, {...state, isLoading: true })
    }),
    on(TeamActions.updateTeams, (state, { updates }) => {
        return adapter.updateMany(updates, {...state, isLoading: true })
    }),
    on(TeamActions.updateTeamSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(TeamActions.updateTeamFailure, (state, { err }) => {
        return {...state, isLoading: false, isDataLoaded: false, hasError: err}
    }),
    on(TeamActions.removeTeam, (state, { id }) => {
        return adapter.removeOne(id, state);
    }),
    on(TeamActions.removeTeams, (state, { ids }) => {
        return adapter.removeMany(ids, state);
    }),
    on(TeamActions.removeTeamSuccess, (state) => {
        return {...state, isLoading: false, hasError: null }
    }),
    on(TeamActions.mapTeam, (state, { entityMap }) => {
        return adapter.mapOne(entityMap, state);
    }),
    on(TeamActions.mapTeams, (state, { entityMap }) => {
        return adapter.map(entityMap, state);
    }),
    on(TeamActions.clearTeams, (state ) => {
        return adapter.removeAll({...state});
    }),
);

export const getTeamState = createFeatureSelector<TeamState>('team');

export const {
    selectAll,
    selectEntities,
    selectIds,
    selectTotal
} = adapter.getSelectors();
