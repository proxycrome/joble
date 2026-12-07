import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import {
  ChatMessage,
  UnsentChatMessage,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';

export interface UnsentMessageState extends EntityState<UnsentChatMessage> {}

export const unsentMessageAdapter = createEntityAdapter<UnsentChatMessage>({
  selectId: (chat) => chat.id,
});

export const intialUnsentMessageState = unsentMessageAdapter.getInitialState();

export const UNSENT_MESSAGE_STATE_KEY = 'unsentMessages';
export const getUnsentMessageState = createFeatureSelector<UnsentMessageState>(
  UNSENT_MESSAGE_STATE_KEY
);
