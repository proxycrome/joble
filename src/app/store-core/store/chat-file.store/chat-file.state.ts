import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import { ChatFile } from 'src/app/suite/features/shared/models/chat';

export interface ChatFileState extends EntityState<ChatFile> {}

export const chatFileAdapter = createEntityAdapter<ChatFile>({
  selectId: (file) => file.chatId,
});

export const intialChatFileState = chatFileAdapter.getInitialState();

export const CHAT_FILE_STATE_KEY = 'chatFiles';

export const getChatFileState =
  createFeatureSelector<ChatFileState>(CHAT_FILE_STATE_KEY);
