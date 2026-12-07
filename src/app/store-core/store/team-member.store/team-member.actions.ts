import { EntityMap, EntityMapOne, Predicate, Update } from '@ngrx/entity';
import { Action, createAction, props } from '@ngrx/store';
import { USER_STATUSES } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { QueryParamsModel } from 'src/app/suite/features/shared/models/base/query-param.model';
import { QueryResultsModel } from 'src/app/suite/features/shared/models/base/query-results.modet';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';

export const fetchTeamMembers = createAction(
  '[TeamMember/API] Fetch TeamMembers',
  props<{ app?: string }>()
);

export const fetchTeamMembersSuccess = createAction(
  '[TeamMember/API] Fetch TeamMembers Success',
  props<{ result: any }>()
);

export const fetchTeamMembersFailure = createAction(
  '[TeamMember/API] Fetch TeamMembers Failed',
  props<{ err: any }>()
);

export const fetchTeamMembersByTeamId = createAction(
  '[TeamMember/API] Fetch TeamMembers By Team ID',
  props<{ teamId: string }>()
);

export const fetchTeamMembersByTeamIdSuccess = createAction(
  '[TeamMember/API] Fetch TeamMembers By Team ID Success',
  props<{ result: any }>()
);

export const fetchTeamMembersByTeamIdFailure = createAction(
  '[TeamMember/API] Fetch TeamMembers By Team ID Failed',
  props<{ err: any }>()
);

export const addTeamMember = createAction(
  '[TeamMember/API] Add TeamMember',
  props<{ teamMember: TeamMemberModel }>()
);

export const addTeamMemberSuccess = createAction(
  '[TeamMember/API] Add TeamMember Success',
  props<{ teamMember: TeamMemberModel }>()
);

export const addTeamMemberFailure = createAction(
  '[TeamMember/API] Add TeamMember Failed',
  props<{ err: any }>()
);

export const inviteTeamMemberToTeam = createAction(
  '[TeamMember/API] Invite TeamMemberTo Tenant ',
  props<{ invitePayload: any }>()
);

export const inviteTeamMemberToTeamSuccess = createAction(
  '[TeamMember/API] Invite TeamMember To Tenant Success',
  props<{ res: any }>()
);

export const inviteTeamMemberToTeamFailure = createAction(
  '[TeamMember/API] Invite TeamMember To Tenant Failed',
  props<{ err: any }>()
);

export const inviteTeamMemberToTenant = createAction(
  '[TeamMember/API] Invite TeamMemberTo Tenant ',
  props<{ invitePayload: any }>()
);

export const inviteTeamMemberToTenantSuccess = createAction(
  '[TeamMember/API] Invite TeamMember To Tenant Success',
  props<{ res: any }>()
);

export const inviteTeamMemberToTenantFailure = createAction(
  '[TeamMember/API] Invite TeamMember To Tenant Failed',
  props<{ err: any }>()
);

export const updateTeamMember = createAction(
  '[TeamMember/API] Update TeamMember',
  props<{ update: Update<TeamMemberModel> }>()
);

export const updateTeamMembers = createAction(
  '[TeamMember/API] Update Multiple TeamMember',
  props<{ updates: Update<TeamMemberModel>[] }>()
);

export const updateTeamMemberSuccess = createAction(
  '[TeamMember/API] Update TeamMember Success'
);

export const updateTeamMemberFailure = createAction(
  '[TeamMember/API] Update TeamMember Failed',
  props<{ err: any }>()
);

export const removeTeamMember = createAction(
  '[TeamMember/API] Remove TeamMember',
  props<{ id: string }>()
);

export const removeTeamMemberSuccess = createAction(
  '[TeamMember/API] Remove TeamMember Success',
  props<{ success: boolean; message: string }>()
);

export const removeTeamMemberFailure = createAction(
  '[TeamMember/API] Remove TeamMember Failed',
  props<{ err: any }>()
);

export const removeTeamMembers = createAction(
  '[TeamMember/API] Remove Multiple TeamMember',
  props<{ ids: string[] }>()
);

export const mapTeamMember = createAction(
  '[TeamMember/API] Map TeamMember',
  props<{ entityMap: EntityMapOne<TeamMemberModel> }>()
);

export const mapTeamMembers = createAction(
  '[TeamMember/API] Map TeamMembers',
  props<{ entityMap: EntityMap<TeamMemberModel> }>()
);

export const deleteTeamMembersByPredicate = createAction(
  '[TeamMember/API] Delete TeamMembers By Predicate',
  props<{ predicate: Predicate<TeamMemberModel> }>()
);

export const clearTeamMembers = createAction(
  '[TeamMember/API] Clear TeamMember'
);

export const updateTeamMemberStatus = createAction(
  '[TeamMember/API] Member Status',
  props<{ id: string; status: USER_STATUSES }>()
);
