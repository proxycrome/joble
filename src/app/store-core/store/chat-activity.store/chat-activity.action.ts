import { Update } from '@ngrx/entity';
import { createAction, props } from '@ngrx/store';
import { ActivityTypes } from 'src/app/suite/features/product-packages/features/chat/model/activity';
import {
  ChatMessage,
  ChatReaction,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import {
  ChatActivityModel,
  ChatActivityResponse,
} from 'src/app/suite/features/shared/models/chat/chat-activity';

const ACTION_SOURCE = '[CHAT ACTIVITY/API]';

export const fetchChatActivities = createAction(
  `${ACTION_SOURCE} fetch chat activities`,
  props<{ page: number; pageNumber: number; activityType?: ActivityTypes }>()
);

export const fetchChatActivitiesSuccess = createAction(
  `${ACTION_SOURCE} fetch chat activities success`,
  props<{ response: ChatActivityResponse }>()
);

export const fetchChatActivitiesFailure = createAction(
  `${ACTION_SOURCE} fetch chat activities failure`,
  props<{ err: any }>()
);

export const updateChatActivity = createAction(
  `${ACTION_SOURCE} update chat activity`,
  props<{ update: Update<ChatActivityModel> }>()
);

export const updateChatActivityMessageReactions = createAction(
  `${ACTION_SOURCE} update chat activity message reactions`,
  props<{ reactions: ChatReaction[]; activityId: string }>()
);

export const updateUnReadCount = createAction(
  `${ACTION_SOURCE} update chat activity unread count`,
  props<{ count: number }>()
);

export const addChatActivity = createAction(
  `${ACTION_SOURCE} add chat activity`,
  props<{ activity: ChatActivityModel }>()
);

export const increaseUnReadCount = createAction(
  `${ACTION_SOURCE} increase chat activities unread count`,
  props<{ count: number }>()
);

export const resetChatActivityState = createAction(
  `${ACTION_SOURCE} reset chat state`
);
