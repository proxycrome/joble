import { createSelector } from '@ngrx/store';
import { chatSidebarAdapter, getChatSidebarState } from './chat-sidebar.state';

const { selectEntities } = chatSidebarAdapter.getSelectors();

const selectChatSidebarEntities = createSelector(
  getChatSidebarState,
  selectEntities
);

export const selectChatSidebarByChatId = (chatId: string) =>
  createSelector(selectChatSidebarEntities, (profiles) => {
    return profiles[chatId];
  });
