import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { ChatMessage } from '../../../suite/features/product-packages/features/chat/model/interfaces';
import { createFeatureSelector } from '@ngrx/store';

export const CHAT_MESSAGE_STATE_KEY = 'chatMessages';
export interface ChatMessageState extends EntityState<ChatMessage> {}

export const messageAdapter = createEntityAdapter<ChatMessage>({
  selectId: (message) => message.id!,
});

export const initialMessageState = messageAdapter.getInitialState();

export const getChatMessageState = createFeatureSelector<ChatMessageState>(
  CHAT_MESSAGE_STATE_KEY
);
