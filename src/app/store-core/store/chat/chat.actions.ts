// chat.actions.ts

import { createAction, props } from '@ngrx/store';
import {
  Chat,
  ChatMessage,
  TypingUser,
} from '../../../suite/features/product-packages/features/chat/model/interfaces';
import { Update } from '@ngrx/entity';

export const loadChatsSuccess = createAction(
  '[Chat] Load Chats Success',
  props<{ chats: Chat[] }>()
);
export const createChat = createAction(
  '[Chat] Create Chat',
  props<{ chat: Chat }>()
);
export const addChats = createAction(
  '[Chat] Add Chats',
  props<{ chats: Chat[] }>()
);
// export const updateChats = createAction(
//   '[Chat] Update Chats',
//   props<{ chats: Update<Chat>[] }>()
// );
// export const selectAllChats = createAction('[Chat] Select All Chats');
export const updateSelectedChatId = createAction(
  '[Chat] Update Selected Chat ID',
  props<{ selectedChatId: string }>()
);
// export const getSelectedChatId = createAction('[Chat] Get Selected Chat ID');
export const clearUnreadMessageCount = createAction(
  '[Chat] Update Unread Message Count',
  props<{ chatId: string }>()
);
export const getUnreadMessageCount = createAction(
  '[Chat] Get Unread Message Count',
  props<{ chatId: string }>()
);
export const updatePageNumber = createAction(
  '[Chat] Update Page Number',
  props<{ chatId: string; pageNumber: number }>()
);
export const getPageNumber = createAction(
  '[Chat] Get Page Number',
  props<{ chatId: string }>()
);
export const addNewMessageToChat = createAction(
  '[Chat] Add Message to Chat',
  props<{ message: ChatMessage }>()
);
export const deleteMessage = createAction(
  '[Chat] Delete Message from Chat',
  props<{ chatId: string; messageId: string }>()
);
export const selectChat = createAction(
  '[Chat] Select a chat by its id',
  props<{ chatId: string }>()
);
export const increaseUnReadCount = createAction(
  '[Chat] Increase UnRead count ',
  props<{ chatId: string }>()
);
export const decreaseUnReadCount = createAction(
  '[Chat] Decrease unread count ',
  props<{ chatId: string }>()
);
export const addPaginatedMessages = createAction(
  '[Chat] Add Paginated Messages to Chat',
  props<{ chatId: string; messages: ChatMessage[]; messageCount: number }>()
);
// export const updateMessage = createAction(
//   '[Chat] update message',
//   props<{ message: ChatMessage }>()
// );
export const AddOrUpdateChat = createAction(
  '[Chat] add or update a chat',
  props<{ chat: Chat }>()
);
export const updateReadStatus = createAction(
  '[Chat] update message read status',
  props<{ updatedMessage: ChatMessage }>()
);
export const updateTypingUser = createAction(
  '[Chat] update typing user for chat',
  props<{ typingUser: TypingUser }>()
);
export const deleteChat = createAction(
  '[Chat] Delete a chat',
  props<{ chatId: string }>()
);
export const updateTotalUnReadCount = createAction(
  '[Chat] Update Total UnRead Count',
  props<{ newTotalUnReadCount: number }>()
);
export const decrementTotalUnReadCount = createAction(
  '[Chat] Decrement Total UnRead Count'
);
export const incrementTotalUnReadCount = createAction(
  '[Chat] Increment Total UnRead Count'
);
export const resetChatState = createAction('[Chat] Reset State');
export const refreshChatState = createAction('[Chat] Refresh State');
export const updateChat = createAction(
  '[Chat] update a chat',
  props<{ update: Update<Chat> }>()
);
export const removeChat = createAction(
  '[Chat] Remove Chat',
  props<{ chatId: string }>()
);
export const subtractFromTotalUnReadCount = createAction(
  '[Chat] Subtract From Total UnRead Count',
  props<{ value: number }>()
);

export const updateChatLastMessage = createAction(
  '[Chat] add last message',
  props<{ message: ChatMessage }>()
);

export const updateChatById = createAction(
  `[Chat] update chat by id`,
  props<{ id: string; update: Partial<Chat> }>()
);
