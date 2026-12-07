import { createAction, props } from '@ngrx/store';
import { ChatMessage } from '../../../suite/features/product-packages/features/chat/model/interfaces';

const ACTION_SOURCE = '[Chat Message]';
export const addMessages = createAction(
  `${ACTION_SOURCE} Load messages`,
  props<{ messages: ChatMessage[] }>()
);

export const addMessage = createAction(
  `${ACTION_SOURCE} Add message`,
  props<{ message: ChatMessage }>()
);

export const updateMessage = createAction(
  `${ACTION_SOURCE} Update Message`,
  props<{ message: ChatMessage }>()
);

export const clearAllMessages = createAction(
  `${ACTION_SOURCE} Clear all messages`
);

export const addOrUpdateMessage = createAction(
  `${ACTION_SOURCE} Add or update existing message`,
  props<{ message: ChatMessage }>()
);

export const removeMessage = createAction(
  `${ACTION_SOURCE} Remove message`,
  props<{ id: string }>()
);

export const updateUnsentMessage = createAction(
  `${ACTION_SOURCE} update unsent message`,
  props<{ message: ChatMessage }>()
);

export const togglePinMessage = createAction(
  `${ACTION_SOURCE} toggle pin message`,
  props<{ id: string; isPinned?: boolean }>()
);
