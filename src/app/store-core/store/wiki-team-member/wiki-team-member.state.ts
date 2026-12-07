import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import {
  WikiAccessFilter,
  WikiAllAccessFilter,
  WikiTeamMember,
} from 'src/app/suite/features/shared/models/wiki';

export interface WikiTeamMemberState extends EntityState<WikiTeamMember> {
  page: number;
  pageSize: number;
  hasMore: boolean;
  loading: boolean;
  filter: WikiAccessFilter;
  error: string | null;
  totalCount: number;
  totalPage: number;
}

export const wikiTeamMemberAdapter = createEntityAdapter<WikiTeamMember>({
  selectId: (member) => member.UserId,
});

export const initialWikiTeamMember =
  wikiTeamMemberAdapter.getInitialState<WikiTeamMemberState>({
    entities: {},
    filter: WikiAllAccessFilter.All,
    ids: [],
    loading: false,
    page: 1,
    pageSize: 30,
    error: null,
    totalCount: 0,
    totalPage: 0,
    hasMore: false,
  });

export const WIKI_TEAM_MEMBER_STATE_KEY = 'wikiTeamMembers';

export const wikiTeamMemberFeatureState =
  createFeatureSelector<WikiTeamMemberState>(WIKI_TEAM_MEMBER_STATE_KEY);
