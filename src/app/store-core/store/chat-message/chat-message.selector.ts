import { createSelector } from '@ngrx/store';
import { getChatMessageState, messageAdapter } from './chat-message.state';
import {
  ChatMessage,
  FileDto,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
const { selectAll, selectEntities } = messageAdapter.getSelectors();

const sortMessages = (
  messages: ChatMessage[],
  order: 'asc' | 'desc' = 'desc'
) => {
  return [...messages].sort((a: ChatMessage, b: ChatMessage) => {
    const lastMessageA = new Date(a.createdAt || Date.now()).getTime();
    const lastMessageB = new Date(b.createdAt || Date.now()).getTime();

    return order === 'desc'
      ? lastMessageB - lastMessageA
      : lastMessageA - lastMessageB;
  });
};

const groupMessagesByDate = (messages: ChatMessage[]) => {
  const groupedMessages: { [date: string]: ChatMessage[] } = {};
  for (const message of messages) {
    const dateKey = new Date(message.createdAt ?? new Date()).toDateString();
    if (!groupedMessages[dateKey]) {
      groupedMessages[dateKey] = [];
    }
    groupedMessages[dateKey].push({ ...message });
  }

  return groupedMessages;
};

export const selectAllMessages = createSelector(getChatMessageState, selectAll);

export const selectMessageEntities = createSelector(
  getChatMessageState,
  selectEntities
);

export const selectMessagesByChatId = (chatId: string) =>
  createSelector(selectAllMessages, (messages) => {
    return messages.filter((d) => d.chatId === chatId);
  });

export const selectMessageById = (id: string) =>
  createSelector(selectMessageEntities, (entities) => {
    return entities[id];
  });

export const selectPinnedMessages = (chatId: string) =>
  createSelector(selectMessagesByChatId(chatId), (messages) => {
    return messages.filter((message) => message.isPinned && !message.isDeleted);
  });

export const selectMessageCount = (chatId: string) =>
  createSelector(selectMessagesByChatId(chatId), (messages) => {
    return messages.length;
  });

export const selectAllMessagesPinnedByUser = (jobProUserId: string) =>
  createSelector(selectAllMessages, (messages) => {
    return messages.filter(
      (message) =>
        message.isPinned && message.senderJobProUserId === jobProUserId
    );
  });

export const selectAllPinnedMessages = createSelector(
  selectAllMessages,
  (messages) => {
    return messages.filter((message) => message.isPinned);
  }
);

export const selectAllPinnedMessagesGroupedByDate = createSelector(
  selectAllPinnedMessages,
  groupMessagesByDate
);

export const selectUserUnReadPinnedMessages = (userId: string) =>
  createSelector(selectAllPinnedMessages, (messages) => {
    return messages.filter((d) => !(d.readBy ?? []).includes(userId));
  });

export const selectUserUnReadPinnedMessageCount = (userId: string) =>
  createSelector(selectUserUnReadPinnedMessages(userId), (messages) => {
    return messages.reduce((count) => count + 1, 0);
  });

export const selectUserUnReadPinnedMessagesGroupByDate = (userId: string) =>
  createSelector(selectUserUnReadPinnedMessages(userId), groupMessagesByDate);

export const selectSortedMessagesByChatId = (chatId: string) =>
  createSelector(selectMessagesByChatId(chatId), (messages) =>
    messages.sort((a, b) => {
      const lastMessageA = new Date(a.createdAt || Date.now()).getTime();
      const lastMessageB = new Date(b.createdAt || Date.now()).getTime();

      return lastMessageB - lastMessageA;
    })
  );

export const selectMessagesWithFilesByChatId = (chatId: string) =>
  createSelector(selectMessagesByChatId(chatId), (messages) =>
    sortMessages(
      messages.filter((message) => message.files && message.files.length > 0)
    )
  );

export const selectAllMessageFilesByChatId = (chatId: string) =>
  createSelector(selectMessagesWithFilesByChatId(chatId), (messages) => {
    const files: FileDto[] = [];
    for (const message of messages) {
      files.push(...(message.files ?? []));
    }
    return files;
  });

export const filterDuplicates = (messages: ChatMessage[]) =>
  createSelector(getChatMessageState, (state) => {
    return messages.filter((message) => !state.entities[message.id!]);
  });
