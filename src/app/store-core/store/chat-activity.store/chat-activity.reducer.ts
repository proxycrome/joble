import { createReducer, on } from '@ngrx/store';
import * as ChatActivityActions from './chat-activity.action';
import {
  chatActivityAdapter,
  initialChatActivityState,
} from './chat-activity.state';
import { DataManager } from 'src/app/utils/data-manager';

const dataManager = new DataManager();

export const chatActivityReducer = createReducer(
  initialChatActivityState,
  on(ChatActivityActions.fetchChatActivities, (state) => {
    return { ...state, isLoading: true, hasError: null };
  }),
  on(ChatActivityActions.fetchChatActivitiesSuccess, (state, { response }) => {
    return chatActivityAdapter.addMany(response.paginatedActivity, {
      ...state,
      isLoading: false,
      isDataLoaded: true,
      pageNumber: response.page,
      pageSize: response.pageSize,
      unReadCount: Array.isArray(response.unReadCount)
        ? response.unReadCount[0] ?? 0
        : response.unReadCount,
    });
  }),
  on(ChatActivityActions.fetchChatActivitiesFailure, (state, { err }) => {
    return { ...state, isLoading: false, hasError: err };
  }),
  on(ChatActivityActions.updateChatActivity, (state, { update }) => {
    return chatActivityAdapter.updateOne(update, { ...state });
  }),
  on(ChatActivityActions.updateUnReadCount, (state, { count }) => {
    return { ...state, unReadCount: count };
  }),
  on(ChatActivityActions.resetChatActivityState, (state) => ({
    ...state,
    isLoading: false,
    isDataLoaded: false,
  })),
  on(
    ChatActivityActions.updateChatActivityMessageReactions,
    (state, { reactions, activityId }) => {
      let activity = dataManager.clone(state.entities[activityId]);
      if (!activity) return { ...state };

      activity.message.reactions = reactions;
      return chatActivityAdapter.updateOne(
        { changes: activity, id: activityId },
        state
      );
    }
  ),
  on(ChatActivityActions.addChatActivity, (state, { activity }) => {
    return chatActivityAdapter.addOne(activity, { ...state });
  }),
  on(ChatActivityActions.increaseUnReadCount, (state, { count }) => {
    return { ...state, unReadCount: state.unReadCount + count };
  })
);
