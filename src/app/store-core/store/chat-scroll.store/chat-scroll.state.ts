import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import { ChatScroll } from 'src/app/suite/features/shared/models/chat';

export interface ChatScrollState extends EntityState<ChatScroll> {}

export const chatScrollAdapter = createEntityAdapter<ChatScroll>({
  selectId: (file) => file.chatId,
});

export const intialChatScrollState = chatScrollAdapter.getInitialState();

export const CHAT_SCROLL_STATE_KEY = 'chatScrolls';

export const getChatScrollState = createFeatureSelector<ChatScrollState>(
  CHAT_SCROLL_STATE_KEY
);
