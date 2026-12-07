// NGRX
import { createFeatureSelector, createReducer, on } from '@ngrx/store';
import {
  EntityState,
  EntityAdapter,
  createEntityAdapter,
  Update,
} from '@ngrx/entity';
// Actions
import * as TeamMemberActions from './team-member.actions';
// Models
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';

export interface TeamMemberState extends EntityState<TeamMemberModel> {
  isLoading: boolean;
  isDataLoaded: boolean;
  hasError: string | null;
  totalCount: number;
  pageSize: number;
  pageNumber: number;
}

export const adapter: EntityAdapter<TeamMemberModel> =
  createEntityAdapter<TeamMemberModel>({
    selectId: (teamMember: TeamMemberModel) => teamMember.Id,
  });

export const initialTeamMemberState: TeamMemberState = adapter.getInitialState({
  isLoading: false,
  isDataLoaded: false,
  hasError: null,
  totalCount: 0,
  pageSize: 0,
  pageNumber: 0,
});

export const teamMemberReducer = createReducer(
  initialTeamMemberState,
  // on(TeamMemberActions.fetchTeamMembersByTeamId, (state) => {
  //     return {...state, isLoading: true }
  // }),
  // on(TeamMemberActions.fetchTeamMembersByTeamIdSuccess, (state, { result }) => {
  //     return adapter.addMany(result,
  //         {...state, isLoading: false, isDataLoaded: true, hasError: null  })
  // }),
  // on(TeamMemberActions.fetchTeamMembersByTeamIdFailure, (state, { err }) => {
  //     return {...state, isLoading: false, isDataLoaded: false, hasError: err}
  // }),
  on(TeamMemberActions.fetchTeamMembersSuccess, (state, { result }) => {
    return adapter.addMany(result, {
      ...state,
      isLoading: false,
      isDataLoaded: true,
      hasError: null,
    });
  }),
  on(TeamMemberActions.addTeamMember, (state) => {
    return { ...state, isLoading: true };
  }),
  on(TeamMemberActions.addTeamMemberSuccess, (state, { teamMember }) => {
    return adapter.setAll([teamMember, ...selectAll(state)], {
      ...state,
      isLoading: false,
    });
  }),
  on(TeamMemberActions.addTeamMemberFailure, (state, { err }) => {
    return { ...state, isLoading: false, isDataLoaded: false, hasError: err };
  }),
  on(TeamMemberActions.updateTeamMember, (state, { update }) => {
    return adapter.updateOne(update, { ...state, isLoading: true });
  }),
  on(TeamMemberActions.updateTeamMembers, (state, { updates }) => {
    return adapter.updateMany(updates, { ...state, isLoading: true });
  }),
  on(TeamMemberActions.updateTeamMemberSuccess, (state) => {
    return { ...state, isLoading: false, hasError: null };
  }),
  on(TeamMemberActions.updateTeamMemberFailure, (state, { err }) => {
    return { ...state, isLoading: false, isDataLoaded: false, hasError: err };
  }),
  on(TeamMemberActions.removeTeamMember, (state, { id }) => {
    return adapter.removeOne(id, state);
  }),
  on(TeamMemberActions.removeTeamMembers, (state, { ids }) => {
    return adapter.removeMany(ids, state);
  }),
  on(TeamMemberActions.removeTeamMemberSuccess, (state) => {
    return { ...state, isLoading: false, hasError: null };
  }),
  on(TeamMemberActions.mapTeamMember, (state, { entityMap }) => {
    return adapter.mapOne(entityMap, state);
  }),
  on(TeamMemberActions.mapTeamMembers, (state, { entityMap }) => {
    return adapter.map(entityMap, state);
  }),
  on(TeamMemberActions.clearTeamMembers, (state) => {
    return adapter.removeAll({ ...state });
  }),
  on(TeamMemberActions.updateTeamMemberStatus, (state, { status, id }) => {
    const member = state.entities[id];
    if (member && member.Status !== status) {
      return adapter.updateOne({ changes: { Status: status }, id }, state);
    }
    return state;
  })
);

export const getTeamMemberState =
  createFeatureSelector<TeamMemberState>('teamMember');

export const { selectAll, selectEntities, selectIds, selectTotal } =
  adapter.getSelectors();
