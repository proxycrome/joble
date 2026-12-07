// chat.reducer.ts

import { createFeatureSelector, createReducer, on } from '@ngrx/store';
import * as ChatActions from './chat.actions';
import {
  Chat,
  ChatUser,
} from '../../../suite/features/product-packages/features/chat/model/interfaces';
import {
  EntityAdapter,
  EntityState,
  Update,
  createEntityAdapter,
} from '@ngrx/entity';
import { selectChatById, selectSelectedChat } from './chat.selector';
import { DataManager } from 'src/app/utils/data-manager';
import { sortMessages } from 'src/app/suite/features/shared/helpers/chat.helper';
const dataManager = new DataManager();
export interface ChatState extends EntityState<Chat> {
  selectedChatId: string | null;
  totalUnReadCount: number;
}

export const chatAdapter: EntityAdapter<Chat> = createEntityAdapter<Chat>({
  selectId: (chat: Chat) => chat.id!,
});

export const initialState: ChatState = {
  ...chatAdapter.getInitialState(),
  selectedChatId: null,
  totalUnReadCount: 0,
};

export const chatReducer = createReducer(
  initialState,

  on(ChatActions.loadChatsSuccess, (state, { chats }) => {
    if (!chats) return state;
    return chatAdapter.setAll(chats, state);
  }),
  on(ChatActions.createChat, (state, { chat }) => {
    const existingChat = state.entities[chat.id!];
    const existingGeneralChat = Object.values(state.entities).find(
      (c) => c?.name?.toLowerCase() === 'general'
    );

    if (existingGeneralChat && chat.name?.toLowerCase() == 'general') {
      return state;
    }

    const messages = sortMessages(dataManager.clone(chat.loadedMessages || []));
    const lastMessage = messages.at(0);
    const users = chat.users ?? [];
    const jobProUserIds = chat.jobProUserIds ?? [];
    const normalizedUsers: ChatUser[] = normalizeUsers({
      users,
      jobProUserIds,
      tenantId: chat.tenantId,
    });

    const chatData = {
      ...chat,
      loadedMessages: [],
      lastMessageTimestamp: lastMessage
        ? new Date(lastMessage.createdAt!).getTime()
        : chat.lastMessageTimestamp ?? 0,
      lastMessage,
      users: normalizedUsers,
    };
    if (existingChat) {
      return chatAdapter.updateOne(
        {
          id: chat.id!,
          changes: chatData,
        },
        state
      );
    } else {
      return chatAdapter.addOne(chatData, state);
    }
  }),
  on(ChatActions.resetChatState, () => {
    return { ...initialState, entities: {}, ids: [] }; // Completely clear and reset the state
  }),
  on(ChatActions.refreshChatState, (state) => {
    return { ...state };
  }),
  // on(ChatActions.selectAllChats, (state) => state),

  on(ChatActions.addNewMessageToChat, (state, { message }) => {
    const chatId = `${message.chatId}`;
    const chat = state.entities[chatId];
    const activeChatId = localStorage.getItem('activeChatId');

    // Handle error cases gracefully:
    if (!chat) {
      console.error(
        `Chat with ID '${chatId}' not found in state. Skipping message update.`
      );
      return state; // Prevent errors when chat doesn't exist
    }

    // Ensure unique message handling:
    if (chat.loadedMessages?.some((msg) => msg.id === message.id)) {
      console.warn(
        `Message with ID '${message.id}' already exists in chat '${chatId}'. Ignoring duplicate.`
      );
      return state; // Avoid updating with duplicate messages
    }

    const lastMessageTimestamp =
      new Date(message.createdAt!)?.getTime() || Date.now();

    const messages = (chat.loadedMessages ?? []).filter(
      (d) => d.id !== message.fID
    );
    const updatedChat: Chat = {
      ...chat,
      loadedMessages: [message, ...messages],
      lastMessageTimestamp,
      unReadMessageCount:
        activeChatId === chatId ? 0 : (chat.unReadMessageCount ?? 0) + 1,
    };

    return chatAdapter.updateOne({ id: chatId, changes: updatedChat }, state);
  }),

  on(ChatActions.clearUnreadMessageCount, (state, { chatId }) => {
    const chat = state.entities[chatId];
    if (chat) {
      const updatedChatWithNewMessage: Chat = {
        ...chat,
        unReadMessageCount: 0,
      };
      return chatAdapter.updateOne(
        { id: chatId, changes: updatedChatWithNewMessage },
        state
      );
    }
    return state;
  }),
  on(
    ChatActions.addPaginatedMessages,
    (state, { chatId, messages, messageCount }) => {
      const updatedChat = state.entities[chatId];

      // If the chat exists, update the loadedMessages
      if (updatedChat) {
        const uniqueMessages = messages.filter(
          (newMessage) =>
            !updatedChat?.loadedMessages?.some(
              (oldMessage) => oldMessage.id === newMessage.id
            )
        );

        const updatedChatWithNewMessage: Chat = {
          ...updatedChat,
          pageNumber: uniqueMessages.length
            ? (updatedChat.pageNumber || 0) + 1
            : updatedChat.pageNumber || 0,
          loadedMessages: [
            ...uniqueMessages,
            ...(updatedChat?.loadedMessages || []),
          ],
          messageCount,
        };
        return chatAdapter.updateOne(
          { id: chatId, changes: updatedChatWithNewMessage },
          state
        );
      }

      return state;
    }
  ),
  on(ChatActions.increaseUnReadCount, (state, { chatId }) => {
    const chat = state.entities[chatId];

    if (chat) {
      const updatedChatWithNewMessage: Chat = {
        ...chat,
        unReadMessageCount: (chat.unReadMessageCount ?? 0) + 1,
      };

      return chatAdapter.updateOne(
        { id: chatId, changes: updatedChatWithNewMessage },
        state
      );
    }

    return state;
  }),
  on(ChatActions.decreaseUnReadCount, (state, { chatId }) => {
    const chat = state.entities[chatId];

    if (chat) {
      const unreadCount = (chat.unReadMessageCount ?? 0) - 1;
      const updatedChatWithNewMessage: Chat = {
        ...chat,
        unReadMessageCount: unreadCount >= 0 ? unreadCount : 0,
      };

      return chatAdapter.updateOne(
        { id: chatId, changes: updatedChatWithNewMessage },
        state
      );
    }

    return state;
  }),
  on(ChatActions.AddOrUpdateChat, (state, { chat }) => {
    if (!chat) return state;
    const found = state.entities[chat.id!];
    if (found)
      return chatAdapter.updateOne(
        {
          id: chat.id!,
          changes: {
            ...chat,
            messageCount: chat.messageCount ?? found.messageCount,
          },
        },
        state
      );
    else {
      return chatAdapter.addOne(chat, state);
    }
  }),
  on(ChatActions.updateTypingUser, (state, { typingUser }) => {
    const chat = state.entities[typingUser.chatId];
    if (chat) {
      const updatedChat: Chat = {
        ...chat,
        typingUser: typingUser,
      };
      return chatAdapter.updateOne(
        { id: typingUser.chatId, changes: updatedChat },
        state
      );
    }
    return state;
  }),
  on(ChatActions.deleteChat, (state, { chatId }) => {
    return chatAdapter.removeOne(chatId, state);
  }),
  on(ChatActions.updateTotalUnReadCount, (state, { newTotalUnReadCount }) => {
    return {
      ...state,
      totalUnReadCount: newTotalUnReadCount > 0 ? newTotalUnReadCount : 0,
    };
  }),
  on(ChatActions.deleteMessage, (state, { chatId, messageId }) => {
    const updatedChat = state.entities[chatId];

    // If the chat exists, update the loadedMessages
    if (updatedChat) {
      const updatedChatWithoutDeletedMessage: Chat = {
        ...updatedChat,
        loadedMessages: (updatedChat.loadedMessages || []).filter(
          (msg) => msg.id !== messageId
        ),
        // Add other properties you may want to update
      };

      return chatAdapter.updateOne(
        { id: chatId, changes: updatedChatWithoutDeletedMessage },
        state
      );
    }

    return state;
  }),
  on(ChatActions.decrementTotalUnReadCount, (state) => {
    let totalUnReadCount = state.totalUnReadCount - 1;
    totalUnReadCount = totalUnReadCount > 0 ? totalUnReadCount : 0;
    return {
      ...state,
      totalUnReadCount,
    };
  }),
  on(ChatActions.incrementTotalUnReadCount, (state) => {
    return {
      ...state,
      totalUnReadCount: state.totalUnReadCount + 1,
    };
  }),
  on(ChatActions.addChats, (state, { chats }) => {
    const chatsClone = dataManager.clone(chats || []).map((chat) => {
      const messages = Array.isArray(chat.loadedMessages)
        ? chat.loadedMessages.flat()
        : [];
      const lastMessage = messages.at(0);
      const users = chat.users ?? [];
      const jobProUserIds = chat.jobProUserIds ?? [];
      const tenantId = chat.tenantId;

      return {
        ...chat,
        loadedMessages: [],
        lastMessageTimestamp: lastMessage
          ? new Date(lastMessage.createdAt!).getTime()
          : chat.lastMessageTimestamp ?? 0,
        lastMessage,
        users: normalizeUsers({ users, jobProUserIds, tenantId }),
      };
    });

    const updatedChats: Update<Chat>[] = chatsClone
      .filter((chat) => !!state.entities[chat.id!])
      .map((chat) => {
        const existingChat = state.entities[chat.id!]!;
        return {
          changes: {
            ...chat,
            lastMessage: chat.lastMessage || existingChat.lastMessage,
            lastMessageTimestamp:
              existingChat.lastMessageTimestamp &&
              existingChat.lastMessageTimestamp > chat.lastMessageTimestamp
                ? existingChat.lastMessageTimestamp
                : chat.lastMessageTimestamp ||
                  existingChat.lastMessageTimestamp,
          },
          id: chat.id!,
        };
      });
    const ids: string[] = (state.ids as string[]) || [];
    // debugger;
    const deletedChats: any[] = ids.filter(
      (id) => !chatsClone.find((d) => d.id === id)
    );

    if (deletedChats.length) {
      state = chatAdapter.removeMany(deletedChats, state);
    }

    if (updatedChats.length > 0) {
      state = chatAdapter.updateMany(updatedChats, state);
    }

    return chatAdapter.addMany(chatsClone, { ...state });
  }),
  on(ChatActions.updateChat, (state, { update }) => {
    return chatAdapter.updateOne(update, state);
  }),
  on(ChatActions.removeChat, (state, { chatId }) => {
    return chatAdapter.removeOne(chatId, state);
  }),
  on(ChatActions.subtractFromTotalUnReadCount, (state, { value }) => {
    const totalUnReadCount = state.totalUnReadCount - value;
    return {
      ...state,
      totalUnReadCount: totalUnReadCount < 0 ? 0 : totalUnReadCount,
    };
  }),
  on(ChatActions.updateChatLastMessage, (state, { message }) => {
    const chat = state.entities[message.chatId];
    if (!chat) return state;

    const messageTimestamp = new Date(message.createdAt!)?.getTime() || 0;
    const lastMessageTimestamp = chat?.lastMessageTimestamp ?? 0;
    const canReplaceLastMessage = messageTimestamp > lastMessageTimestamp;
    const lastMessage = canReplaceLastMessage ? message : chat.lastMessage;

    return chatAdapter.updateOne(
      {
        id: message.chatId,
        changes: {
          ...chat,
          lastMessage,
          lastMessageTimestamp: messageTimestamp,
        },
      },
      state
    );
  }),
  on(ChatActions.updateChatById, (state, { id, update }) => {
    return chatAdapter.updateOne({ changes: update, id }, { ...state });
  })
);
export const getChatState = createFeatureSelector<ChatState>('chat');

export const { selectAll, selectEntities, selectIds, selectTotal } =
  chatAdapter.getSelectors();

const normalizeUsers = ({
  users,
  jobProUserIds,
  tenantId,
}: {
  users: ChatUser[];
  jobProUserIds: string[];
  tenantId: string;
}) => {
  return jobProUserIds.map((id, index) => {
    if (typeof users[index] === 'object') return users[index];

    return {
      id: users[index] as any,
      jobProUserId: id,
      tenantId: [tenantId],
      username: '',
    };
  });
};
