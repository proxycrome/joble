import { createSelector } from '@ngrx/store';
import {
  wikiTeamMemberAdapter,
  wikiTeamMemberFeatureState,
} from './wiki-team-member.state';
import {
  WikiAccessFilter,
  WikiAllAccessFilter,
} from 'src/app/suite/features/shared/models/wiki';

const { selectAll, selectEntities } = wikiTeamMemberAdapter.getSelectors();

export const selectAllWikiTeamMembers = createSelector(
  wikiTeamMemberFeatureState,
  selectAll
);

export const selectWikiTeamMemberEntities = createSelector(
  wikiTeamMemberFeatureState,
  selectEntities
);

export const selectWikiTeamMembersFilteredBy = (filter: WikiAccessFilter) =>
  createSelector(selectAllWikiTeamMembers, (members) => {
    switch (filter) {
      case WikiAllAccessFilter.All:
        return members;
      default:
        return members.filter((d) => d.AccessStatus === filter);
    }
  });

export const selectWikiTeamMemberPage = createSelector(
  wikiTeamMemberFeatureState,
  (state) => state.page
);

export const selectWikiTeamMemberLoading = createSelector(
  wikiTeamMemberFeatureState,
  (state) => state.loading
);

export const selectWikiTeamMemberError = createSelector(
  wikiTeamMemberFeatureState,
  (state) => state.error
);

export const selectWikiTeamMemberFilter = createSelector(
  wikiTeamMemberFeatureState,
  (state) => state.filter
);

export const selectWikiTeamMemberHasMore = createSelector(
  wikiTeamMemberFeatureState,
  (state) => state.hasMore
);
