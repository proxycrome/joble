import { EntityMap, EntityMapOne, Predicate, Update } from '@ngrx/entity';
import { Action, createAction, props } from '@ngrx/store';
import { QueryParamsModel } from 'src/app/suite/features/shared/models/base/query-param.model';
import { QueryResultsModel } from 'src/app/suite/features/shared/models/base/query-results.modet';
import {
  createTeamModel,
  TeamModel,
} from 'src/app/suite/features/shared/models/team/team.model';

export const fetchTeams = createAction(
  '[Team/API] Fetch Teams',
  props<{ page: number; pageSize: number }>()
);

export const fetchTeamsSuccess = createAction(
  '[Team/API] Fetch Teams Success',
  props<{ result: any }>()
);

export const fetchTeamsFailure = createAction(
  '[Team/API] Fetch Teams Failed',
  props<{ err: any }>()
);

export const addTeam = createAction(
  '[Team/API] Add Team',
  props<{ team: createTeamModel }>()
);

export const addTeamSuccess = createAction(
  '[Team/API] Add Team Success',
  props<{ team: TeamModel }>()
);

export const addTeamFailure = createAction(
  '[Team/API] Add Team Failed',
  props<{ err: any }>()
);

export const updateTeam = createAction(
  '[Team/API] Update Team',
  props<{ update: Update<TeamModel> }>()
);

export const updateTeams = createAction(
  '[Team/API] Update Multiple Team',
  props<{ updates: Update<TeamModel>[] }>()
);

export const updateTeamSuccess = createAction('[Team/API] Update Team Success');

export const updateTeamFailure = createAction(
  '[Team/API] Update Team Failed',
  props<{ err: any }>()
);

export const removeTeam = createAction(
  '[Team/API] Remove Team',
  props<{ id: string }>()
);

export const removeTeamSuccess = createAction(
  '[Team/API] Remove Team Success',
  props<{ success: boolean; message: string }>()
);

export const removeTeamFailure = createAction(
  '[Team/API] Remove Team Failed',
  props<{ err: any }>()
);

export const removeTeams = createAction(
  '[Team/API] Remove Multiple Team',
  props<{ ids: string[] }>()
);

export const mapTeam = createAction(
  '[Team/API] Map Team',
  props<{ entityMap: EntityMapOne<TeamModel> }>()
);

export const mapTeams = createAction(
  '[Team/API] Map Teams',
  props<{ entityMap: EntityMap<TeamModel> }>()
);

export const deleteTeamsByPredicate = createAction(
  '[Team/API] Delete Teams By Predicate',
  props<{ predicate: Predicate<TeamModel> }>()
);

export const clearTeams = createAction('[Team/API] Clear Team');
