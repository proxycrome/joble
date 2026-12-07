import { createAction, props } from '@ngrx/store';
import {
  UpdateTeamMemberAccessRequest,
  UpdateTeamMembersAccessRequest,
  WikiAccessFilter,
  WikiTeamMember,
} from 'src/app/suite/features/shared/models/wiki';

const SOURCE = '[Wiki Team Member]';

export const fetchWikiTeamMember = createAction(
  `${SOURCE} fetch team members`,
  props<{ page: number; pageSize: number; filter: WikiAccessFilter }>()
);

export const fetchWikiTeamMembersSuccess = createAction(
  `${SOURCE} fetch team members success`,
  props<{
    members: WikiTeamMember[];
    page: number;
    pageSize: number;
    totalPage: number;
    totalCount: number;
    hasMore: boolean;
    filter: WikiAccessFilter;
  }>()
);

export const fetchWikiTeamMembersFailure = createAction(
  `${SOURCE} fetch team members failure`,
  props<{ error: string }>()
);

export const updateWikiTeamMembersAccess = createAction(
  `${SOURCE} update team members access`,
  props<{ request: UpdateTeamMembersAccessRequest }>()
);

export const updateWikiTeamMembersAccessSuccess = createAction(
  `${SOURCE} update team members access success`,
  props<{
    update: UpdateTeamMemberAccessRequest[];
  }>()
);

export const updateWikiTeamMembersAccessFailure = createAction(
  `${SOURCE} update team members access failure`,
  props<{ error: string }>()
);

export const clearWikiTeamMembers = createAction(
  `${SOURCE} clear team members`
);

export const toggleWikiTeamMembersLoading = createAction(
  `${SOURCE} stop team members loading`,
  props<{ loading: boolean }>()
);
