import { createSelector } from '@ngrx/store';
import { chatFileAdapter, getChatFileState } from './chat-file.state';

const { selectAll } = chatFileAdapter.getSelectors();

export const selectAllChatFiles = createSelector(getChatFileState, selectAll);

export const selectChatFilesByUserAndChatId = (
  chatId: string,
  userId: string
) =>
  createSelector(selectAllChatFiles, (files) => {
    return files.filter((d) => d.chatId === chatId && d.userId === userId);
  });

export const selectChatFilesByChatId = (chatId: string) =>
  createSelector(selectAllChatFiles, (files) => {
    return files.filter((d) => d.chatId === chatId);
  });
