// chat.selectors.ts

import { createSelector } from '@ngrx/store';
import {
  CHAT_TYPE,
  ChatMessage,
  ChatMessageFilter,
} from '../../../suite/features/product-packages/features/chat/model/interfaces';
import {
  getChatState,
  selectAll,
  selectEntities,
  selectIds,
  selectTotal,
} from './chat.reducer';
import { getChatMessageState } from '@store/chat-message';
import {
  isSelfChat,
  normalizeChatUsers,
} from 'src/app/suite/features/shared/helpers/chat.helper';

const sortMessageInDescOrderByCreatedAt = (a: ChatMessage, b: ChatMessage) => {
  const lastMessageA = new Date(a.createdAt || Date.now()).getTime();
  const lastMessageB = new Date(b.createdAt || Date.now()).getTime();

  return lastMessageB - lastMessageA;
};

export const selectAllChats = createSelector(getChatState, selectAll);
export const selectChatTotal = createSelector(getChatState, selectTotal);
export const selectChatEntities = createSelector(getChatState, selectEntities);
export const selectChatIds = createSelector(getChatState, selectIds);
export const selectTotalUnReadCount = createSelector(
  getChatState,
  (state) => state.totalUnReadCount
);

export const selectChatById = (id: string) =>
  createSelector(selectChatEntities, (entities) => entities[id]);

export const selectUnreadMessageCountForChat = (chatId: string) =>
  createSelector(
    selectChatEntities,
    (entities) => entities[chatId]?.unReadMessageCount || 0
  );

export const getSelectedChatId = createSelector(
  getChatState,
  (state) => state.selectedChatId
);

export const selectPageNumberForChat = (chatId: string) =>
  createSelector(
    selectChatEntities,
    (entities) => entities[chatId]?.pageNumber || 0
  );
export const selectSortedChats = createSelector(
  selectChatEntities,
  (chatEntities) =>
    Object.values(chatEntities)
      .slice()
      .sort((a, b) => {
        // Sort by the timestamp of the newest message in ascending order
        const aNewestMessageTime =
          a?.loadedMessages?.[a.loadedMessages.length - 1]?.createdAt || 0;
        const bNewestMessageTime =
          b?.loadedMessages?.[b.loadedMessages.length - 1]?.createdAt || 0;
        return +aNewestMessageTime - +bNewestMessageTime;
      })
);

export const selectSelectedChat = createSelector(
  selectChatEntities,
  getSelectedChatId,
  (chats, selectedChatId) => (selectedChatId ? chats[selectedChatId] : null)
);
export const selectAllChatsArray = createSelector(
  selectChatEntities,
  (entities) => Object.values(entities)
);
export const selectLoadedMessagesByChatId = (chatId: string) =>
  createSelector(
    selectChatEntities,
    (entities) => entities[chatId]?.loadedMessages || []
  );

export const selectChatMessageCountByChatId = (chatId: string) =>
  createSelector(
    selectChatEntities,
    (entities) => (entities[chatId]?.loadedMessages || []).length
  );

export const selectDMChats = createSelector(selectAllChats, (chats) =>
  chats.filter((d) => d.chatType === CHAT_TYPE.DM)
);

export const selectCircleChats = createSelector(selectAllChats, (chats) =>
  chats.filter((d) => d.chatType === CHAT_TYPE.CIRCLE)
);

export const selectAllChatSortedByLastMessageTimestamp = createSelector(
  selectAllChats,
  (chats) =>
    chats.sort((a, b) => {
      const lastMessageATimeStamp = a.lastMessageTimestamp ?? 0;
      const lastMessageBTimeStamp = b.lastMessageTimestamp ?? 0;
      return lastMessageBTimeStamp - lastMessageATimeStamp;
    })
);

export const selectAllDirectMessages = createSelector(
  selectAllChatSortedByLastMessageTimestamp,
  (chats) => chats.filter((d) => d.chatType === CHAT_TYPE.DM)
);

export const selectAllDirectMessagesFilterBy = (filter: ChatMessageFilter) =>
  createSelector(selectAllDirectMessages, (chats) => {
    switch (filter) {
      case ChatMessageFilter.None:
      case ChatMessageFilter.All:
        return chats;
      case ChatMessageFilter.UnRead:
        return chats.filter((d) => (d.unReadMessageCount ?? 0) > 0);
    }
  });

export const selectAllCircles = createSelector(
  selectAllChatSortedByLastMessageTimestamp,
  (chats) => chats.filter((d) => d.chatType === CHAT_TYPE.CIRCLE)
);

export const selectAllCirclesFilterBy = (
  filter: ChatMessageFilter,
  jobProUserID: string
) =>
  createSelector(selectAllCircles, (chats) => {
    switch (filter) {
      case ChatMessageFilter.None:
      case ChatMessageFilter.All:
        return chats.filter((d) => d.jobProUserIds.includes(jobProUserID));
      case ChatMessageFilter.UnRead:
        return chats.filter(
          (d) =>
            (d.unReadMessageCount ?? 0) > 0 &&
            d.jobProUserIds.includes(jobProUserID)
        );
    }
  });

export const selectAllChatMessages = createSelector(selectAllChats, (chats) => {
  const messages = [];
  for (const chat of chats) {
    const loadedMessages = chat.loadedMessages ?? [];
    messages.push(...loadedMessages);
  }
  return messages.sort(sortMessageInDescOrderByCreatedAt);
});

export const selectTotalChatMessageCount = (chatId: string) =>
  createSelector(selectChatById(chatId), (chat) => {
    return chat?.messageCount ?? 0;
  });

export const selectDMChatById = (
  jobProUserID: string,
  currentUserJobProId?: string
) =>
  createSelector(selectDMChats, (chats) => {
    return chats
      .filter((d) => {
        if (jobProUserID === currentUserJobProId) {
          const users = normalizeChatUsers(d.users ?? []);
          return isSelfChat(users, currentUserJobProId);
        }
        return (
          d.jobProUserIds.length === 2 && d.jobProUserIds.includes(jobProUserID)
        );
      })
      .at(0);
  });

export const selectCircleChatsByName = (name: string) =>
  createSelector(selectCircleChats, (chats) =>
    chats.filter((d) =>
      (d.name ?? '').toLowerCase().includes(name.toLowerCase())
    )
  );

export const selectTotalUnReadMessageCount = (jobProUserId: string) =>
  createSelector(selectAllChats, (chats) => {
    return chats.reduce((count, chat) => {
      const ids = chat.jobProUserIds ?? [];
      const isMember = ids.includes(jobProUserId);
      if (isMember) count += chat.unReadMessageCount ?? 0;
      return count;
    }, 0);
  });
