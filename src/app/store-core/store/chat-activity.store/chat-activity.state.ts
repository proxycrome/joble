import { EntityAdapter, EntityState, createEntityAdapter } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import { ChatActivityModel } from 'src/app/suite/features/shared/models/chat/chat-activity';

export interface ChatActivityState extends EntityState<ChatActivityModel> {
  isLoading: boolean;
  isDataLoaded: boolean;
  hasError: string | null;
  totalCount: number;
  pageSize: number;
  pageNumber: number;
  unReadCount: number;
}

export const chatActivityAdapter: EntityAdapter<ChatActivityModel> =
  createEntityAdapter({
    selectId: (activity: ChatActivityModel) => `${activity.id}`,
  });

export const initialChatActivityState: ChatActivityState =
  chatActivityAdapter.getInitialState({
    isLoading: false,
    isDataLoaded: false,
    hasError: null,
    totalCount: 0,
    pageSize: 20,
    pageNumber: 0,
    unReadCount: 0,
  });

export const { selectAll, selectEntities, selectIds, selectTotal } =
  chatActivityAdapter.getSelectors();

export const getChatActivityState =
  createFeatureSelector<ChatActivityState>('chatActivity');
