import { Update } from '@ngrx/entity';
import { createAction, props } from '@ngrx/store';
import { TeamMemberCalendarSubscription } from 'src/app/suite/features/shared/models/calendar';
import { ITeamMember } from 'src/app/suite/features/shared/models/project/meeting.model';

const ACTION_SOURCE = `[TEAM MEMBER CALENDAR SUBSCRIPTION]`;

export const subscribeToCalendar = createAction(
  `${ACTION_SOURCE} subscribe to team member calendar`,
  props<{ subscription: TeamMemberCalendarSubscription }>()
);

export const subscribeToAllCalendar = createAction(
  `${ACTION_SOURCE} subscribe to all team members calendar`,
  props<{ subscriptions: TeamMemberCalendarSubscription[] }>()
);

export const unSubscribeFromCalendar = createAction(
  `${ACTION_SOURCE} unsubscribe from team member calendar`,
  props<{ Id: string }>()
);

export const clearSubscription = createAction(
  `${ACTION_SOURCE} clear subscriptions`
);

export const updateSubscription = createAction(
  `${ACTION_SOURCE} update subscription`,
  props<{ update: Update<TeamMemberCalendarSubscription> }>()
);
