import { createAction, props } from '@ngrx/store';
import { ChatBotMessage } from 'src/app/suite/features/shared/models/chat/chat-bot';

const ACTION_SOURCE = '[CHAT BOT/API]';

export const addChatBotMessages = createAction(
  `${ACTION_SOURCE} add messages`,
  props<{ messages: ChatBotMessage[] }>()
);

export const addChatBotMessage = createAction(
  `${ACTION_SOURCE} add message`,
  props<{ message: ChatBotMessage }>()
);

export const updateChatBotMessage = createAction(
  `${ACTION_SOURCE} update message`,
  props<{ message: ChatBotMessage }>()
);

export const updateBotState = createAction(
  `${ACTION_SOURCE} update bot state`,
  props<{ isStreaming: boolean }>()
);

export const clearChatBotMessages = createAction(
  `${ACTION_SOURCE} Clear chat bot messages`
);
