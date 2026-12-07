import { createReducer, on } from '@ngrx/store';
import {
  initialWikiTeamMember,
  wikiTeamMemberAdapter,
} from './wiki-team-member.state';
import {
  clearWikiTeamMembers,
  fetchWikiTeamMember,
  fetchWikiTeamMembersFailure,
  fetchWikiTeamMembersSuccess,
  toggleWikiTeamMembersLoading,
  updateWikiTeamMembersAccess,
  updateWikiTeamMembersAccessFailure,
  updateWikiTeamMembersAccessSuccess,
} from './wiki-team-member.actions';
import { WikiAllAccessFilter } from 'src/app/suite/features/shared/models/wiki';

export const wikiTeamMemberReducer = createReducer(
  initialWikiTeamMember,
  on(fetchWikiTeamMember, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(
    fetchWikiTeamMembersSuccess,
    (
      state,
      { members, page, pageSize, filter, totalPage, totalCount, hasMore }
    ) => {
      const updates = members.filter((d) => !!state.entities[d.UserId]);
      const newMembers = members.filter((d) => !state.entities[d.UserId]);

      if (updates.length > 0) {
        state = wikiTeamMemberAdapter.updateMany(
          updates.map((d) => ({ id: d.UserId, changes: d })),
          state
        );
      }
      return wikiTeamMemberAdapter.addMany(newMembers, {
        ...state,
        page,
        pageSize,
        filter,
        totalCount,
        totalPage,
        loading: false,
        hasMore,
      });
    }
  ),
  on(fetchWikiTeamMembersFailure, (state, { error }) => ({
    ...state,
    loading: true,
    error,
  })),
  on(updateWikiTeamMembersAccess, (state) => ({
    ...state,
    error: null,
  })),
  on(updateWikiTeamMembersAccessSuccess, (state, { update }) => {
    const updates = update.map((d) => ({
      id: d.UserId,
      changes: { AccessStatus: d.AccessStatus },
    }));
    return wikiTeamMemberAdapter.updateMany(updates, state);
  }),
  on(updateWikiTeamMembersAccessFailure, (state, { error }) => ({
    ...state,
    error,
  })),
  on(clearWikiTeamMembers, (state) =>
    wikiTeamMemberAdapter.removeAll({
      ...state,
      page: 1,
      pageSize: 30,
    })
  ),
  on(toggleWikiTeamMembersLoading, (state, { loading }) => ({
    ...state,
    loading,
  }))
);
