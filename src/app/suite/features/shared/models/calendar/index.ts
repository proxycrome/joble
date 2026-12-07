import { TeamMemberModel } from '../team/team-member.model';

export enum CalendarFilterOptions {
  External = 'external',
  Meeting = 'meeting',
  Todo = 'todo',
  Trigger = 'trigger',
}

export interface TeamMemberCalendarSubscription {
  Id: string;
  Profile: TeamMemberModel;
  Color: string;
}

export enum TeamMemberCalendarSubscriptionFilters {
  All = 'All',
  Subscribe = 'Subscribe',
  UnSubscribe = 'UnSubscribe',
}
