import { createSelector } from '@ngrx/store';
import { getChatActivityState, selectAll } from './chat-activity.state';
import { ActivityTypes } from 'src/app/suite/features/product-packages/features/chat/model/activity';
import { ChatActivityModel } from 'src/app/suite/features/shared/models/chat/chat-activity';

const groupActivtiesByDate = (activities: ChatActivityModel[]) => {
  const grouped: { [date: string]: ChatActivityModel[] } = {};
  for (const activity of activities) {
    const dateKey = new Date(activity.createdAt ?? new Date()).toDateString();
    if (!grouped[dateKey]) {
      grouped[dateKey] = [];
    }
    grouped[dateKey].push({ ...activity });
  }

  return grouped;
};

export const selectIsLoading = createSelector(
  getChatActivityState,
  (state) => state.isLoading
);

export const selectIsDataLoaded = createSelector(
  getChatActivityState,
  (state) => state.isDataLoaded
);

export const selectDataState = createSelector(
  getChatActivityState,
  (state) => ({ isDataLoaded: state.isDataLoaded, isLoading: state.isLoading })
);

export const selectUnReadCount = createSelector(
  getChatActivityState,
  (state) => state.unReadCount
);

export const selectHasError = createSelector(
  getChatActivityState,
  (state) => state.hasError
);

export const selectAllChatActivities = createSelector(
  getChatActivityState,
  selectAll
);

export const selectAllSortedChatActivities = createSelector(
  selectAllChatActivities,
  (activities) => {
    return activities.sort((a, b) => {
      const createdAtA = new Date(a.createdAt || Date.now()).getTime();
      const createdAtB = new Date(b.createdAt || Date.now()).getTime();

      return createdAtB - createdAtA;
    });
  }
);

export const selectAllChatActivitiesGroupedByDate = createSelector(
  selectAllSortedChatActivities,
  groupActivtiesByDate
);

export const selectAllMentionActivities = createSelector(
  selectAllSortedChatActivities,
  (activities) => {
    return activities.filter((d) => d.activityType === ActivityTypes.MENTION);
  }
);

export const selectAllMentionActivitiesGroupedByDate = createSelector(
  selectAllMentionActivities,
  groupActivtiesByDate
);

export const selectAllReactionActivities = createSelector(
  selectAllSortedChatActivities,
  (activities) => {
    return activities.filter((d) => d.activityType === ActivityTypes.REACTION);
  }
);

export const selectAllReactionActivitiesGroupedByDate = createSelector(
  selectAllReactionActivities,
  groupActivtiesByDate
);

export const selectAllInviteActivities = createSelector(
  selectAllSortedChatActivities,
  (activities) => {
    return activities.filter((d) => d.activityType === ActivityTypes.INVITE);
  }
);

export const selectAllInviteActivitiesGroupedByDate = createSelector(
  selectAllInviteActivities,
  groupActivtiesByDate
);
