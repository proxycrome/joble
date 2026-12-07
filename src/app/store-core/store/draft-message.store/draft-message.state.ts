import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import { DraftChatMessage } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';

export interface DraftMessageState extends EntityState<DraftChatMessage> {}

export const draftMessageAdapter = createEntityAdapter<DraftChatMessage>({
  selectId: (message) => message.chatId,
});

export const intialDraftMessageState = draftMessageAdapter.getInitialState();

export const DRAFT_MESSAGE_STATE_KEY = 'draftMessages';
export const getDraftMessageState = createFeatureSelector<DraftMessageState>(
  DRAFT_MESSAGE_STATE_KEY
);
