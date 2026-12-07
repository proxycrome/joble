import { createAction, props } from '@ngrx/store';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';

export const fetchTeamMembersWithSkills = createAction(
  '[TeamMemberWithSkills/API] Fetch TeamMembersWithSkills'
);

export const fetchTeamMembersWithSkillsSuccess = createAction(
  '[TeamMemberWithSkills/API] Fetch TeamMembersWithSkills Success',
  props<{ result: any }>()
);

export const fetchTeamMembersWithSkillsFailure = createAction(
  '[TeamMemberWithSkills/API] Fetch TeamMembersWithSkills Failed',
  props<{ err: any }>()
);

export const clearTeamMembersWithSkills = createAction(
  '[TeamMemberWithSkills/API] Clear TeamMemberWithSkills'
);

export const addTeamMember = createAction(
  '[Team] Add Team Member',
  props<{ teamMemberWithSkills: TeamMemberModel }>()
);

export const removeTeamMember = createAction(
  '[Team] Remove Team Member',
  props<{ teamMemberId: number }>()
);