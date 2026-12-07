import { createSelector } from '@ngrx/store';
import { getChatBotMessageState, selectAll } from './chat-bot-message.state';
import { ChatBotMessage } from 'src/app/suite/features/shared/models/chat/chat-bot';

const sortMessageInDescOrder = (a: ChatBotMessage, b: ChatBotMessage) => {
  const lastMessageA = new Date(a.timestamp || Date.now()).getTime();
  const lastMessageB = new Date(b.timestamp || Date.now()).getTime();

  return lastMessageB - lastMessageA;
};

const groupMessagesByDate = (messages: ChatBotMessage[]) => {
  const groupedMessages: { [date: string]: ChatBotMessage[] } = {};
  for (const message of messages) {
    const dateKey = new Date(message.timestamp ?? new Date()).toDateString();

    if (!groupedMessages[dateKey]) {
      groupedMessages[dateKey] = [];
    }
    groupedMessages[dateKey].push({ ...message });
  }

  return groupedMessages;
};

export const selectChatState = createSelector(
  getChatBotMessageState,
  (state) => state
);

export const selectAllMessages = createSelector(
  getChatBotMessageState,
  selectAll
);

export const selectGroupedMessages = createSelector(
  selectAllMessages,
  (messages) => {
    messages = messages.sort(sortMessageInDescOrder);
    return groupMessagesByDate(messages);
  }
);
