// NGRX
import { createFeatureSelector, createReducer, on } from '@ngrx/store';
import {
  EntityState,
  EntityAdapter,
  createEntityAdapter,
  Update,
} from '@ngrx/entity';
// Actions
import * as TeamMemberWithSkillsActions from './team-member-skills.actions';
// Models
import { TeamMemberWithSkillsModel } from 'src/app/suite/features/shared/models/team/team-member.model';

export interface TeamMemberWithSkillsState extends EntityState<TeamMemberWithSkillsModel> {
  isLoading: boolean;
  isDataLoaded: boolean;
  hasError: string | null;
  totalCount: number;
  pageSize: number;
  pageNumber: number;
}

export const adapter: EntityAdapter<TeamMemberWithSkillsModel> =
  createEntityAdapter<TeamMemberWithSkillsModel>({
    selectId: (teamMember: TeamMemberWithSkillsModel) => teamMember.auth_user_id,
  });

export const initialTeamMemberWithSkillsState: TeamMemberWithSkillsState = adapter.getInitialState({
  isLoading: false,
  isDataLoaded: false,
  hasError: null,
  totalCount: 0,
  pageSize: 0,
  pageNumber: 0,
});

export const teamMemberWithSkillsReducer = createReducer(
  initialTeamMemberWithSkillsState,
  on(TeamMemberWithSkillsActions.fetchTeamMembersWithSkills, (state) => ({ ...state, loading: true })),

  on(TeamMemberWithSkillsActions.fetchTeamMembersWithSkillsSuccess, (state, { result }) => {
    return adapter.addMany(result, {
      ...state,
      isLoading: false,
      isDataLoaded: true,
      hasError: null,
    });
  })
);

export const getTeamMemberWithSkillsState =
  createFeatureSelector<TeamMemberWithSkillsState>('teamMemberWithSkills');

export const { selectAll, selectEntities, selectIds, selectTotal } =
  adapter.getSelectors();
