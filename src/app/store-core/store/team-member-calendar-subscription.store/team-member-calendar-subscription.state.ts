import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import { TeamMemberCalendarSubscription } from 'src/app/suite/features/shared/models/calendar';

export const TEAM_MEMBER_CALENDAR_SUBSCRIPTION_STATE_KEY =
  'teamMemberCalendarSubscriptions';

export interface TeamMemberCalendarSubscriptionState
  extends EntityState<TeamMemberCalendarSubscription> {}

export const teamMemberCalendarSubscriptionAdapter =
  createEntityAdapter<TeamMemberCalendarSubscription>({
    selectId: (subscription) => {
      return subscription.Id;
    },
  });

export const initialTeamMemberCalendarSubscriptionState: TeamMemberCalendarSubscriptionState =
  teamMemberCalendarSubscriptionAdapter.getInitialState();

export const getTeamMemberCalendarSubscriptionState =
  createFeatureSelector<TeamMemberCalendarSubscriptionState>(
    TEAM_MEMBER_CALENDAR_SUBSCRIPTION_STATE_KEY
  );
