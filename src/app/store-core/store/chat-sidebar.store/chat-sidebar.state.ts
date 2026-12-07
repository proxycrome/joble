import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import { ChatSidebar } from 'src/app/suite/features/shared/models/chat';

export const CHAT_SIDEBAR_STATE_KEY = 'chatSidebar';

export interface ChatSidebarState extends EntityState<ChatSidebar> {}

export const chatSidebarAdapter = createEntityAdapter<ChatSidebar>({
  selectId: (profile) => profile.chatId,
});

export const initialChatSidebarState = chatSidebarAdapter.getInitialState();

export const getChatSidebarState = createFeatureSelector<ChatSidebarState>(
  CHAT_SIDEBAR_STATE_KEY
);
