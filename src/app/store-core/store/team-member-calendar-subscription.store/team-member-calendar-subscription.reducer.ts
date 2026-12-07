import { createReducer, on } from '@ngrx/store';
import {
  initialTeamMemberCalendarSubscriptionState,
  teamMemberCalendarSubscriptionAdapter,
} from './team-member-calendar-subscription.state';
import * as TeamMemberCalendarSubscriptionActions from './team-member-calendar-subscription.action';

export const teamMemberCalendarSubscriptionReducer = createReducer(
  initialTeamMemberCalendarSubscriptionState,
  on(
    TeamMemberCalendarSubscriptionActions.subscribeToCalendar,
    (state, { subscription }) => {
      return teamMemberCalendarSubscriptionAdapter.addOne(subscription, {
        ...state,
      });
    }
  ),
  on(
    TeamMemberCalendarSubscriptionActions.subscribeToAllCalendar,
    (state, { subscriptions }) => {
      return teamMemberCalendarSubscriptionAdapter.addMany(subscriptions, {
        ...state,
      });
    }
  ),
  on(
    TeamMemberCalendarSubscriptionActions.unSubscribeFromCalendar,
    (state, { Id }) => {
      return teamMemberCalendarSubscriptionAdapter.removeOne(Id, { ...state });
    }
  ),
  on(
    TeamMemberCalendarSubscriptionActions.updateSubscription,
    (state, { update }) => {
      return teamMemberCalendarSubscriptionAdapter.updateOne(update, {
        ...state,
      });
    }
  ),
  on(TeamMemberCalendarSubscriptionActions.clearSubscription, (state) => {
    return teamMemberCalendarSubscriptionAdapter.removeAll({
      ...state,
    });
  })
);
