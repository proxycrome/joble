import { createSelector } from '@ngrx/store';
import {
  getTeamMemberCalendarSubscriptionState,
  teamMemberCalendarSubscriptionAdapter,
} from './team-member-calendar-subscription.state';

const { selectAll, selectEntities } =
  teamMemberCalendarSubscriptionAdapter.getSelectors();

export const selectAllTeamMemberCalendarSubscriptions = createSelector(
  getTeamMemberCalendarSubscriptionState,
  selectAll
);

export const selecTeamMemberCalendarSubscriptionEntities = createSelector(
  getTeamMemberCalendarSubscriptionState,
  selectEntities
);

export const selectTeamMemberCalendarSubscriptionById = (id: string) =>
  createSelector(selecTeamMemberCalendarSubscriptionEntities, (entities) => {
    return entities[id];
  });
