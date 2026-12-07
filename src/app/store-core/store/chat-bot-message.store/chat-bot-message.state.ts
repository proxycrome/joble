import { EntityAdapter, EntityState, createEntityAdapter } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import { ChatBotMessage } from 'src/app/suite/features/shared/models/chat/chat-bot';

export interface ChatBotMessageState extends EntityState<ChatBotMessage> {
  isLoading: boolean;
  isDataLoaded: boolean;
  hasError: string | null;
  totalCount: number;
  pageSize: number;
  pageNumber: number;
  isStreaming: boolean;
}

export const chatBotMessageAdapter: EntityAdapter<ChatBotMessage> =
  createEntityAdapter<ChatBotMessage>({
    selectId: (message: ChatBotMessage) => `${message.message_id}`,
  });

export const initialchatBotState: ChatBotMessageState =
  chatBotMessageAdapter.getInitialState({
    isLoading: false,
    isDataLoaded: false,
    hasError: null,
    totalCount: 0,
    pageSize: 0,
    pageNumber: 0,
    isStreaming: false,
  });

export const { selectAll, selectEntities, selectIds, selectTotal } =
  chatBotMessageAdapter.getSelectors();

export const getChatBotMessageState =
  createFeatureSelector<ChatBotMessageState>('chatBotMessages');
