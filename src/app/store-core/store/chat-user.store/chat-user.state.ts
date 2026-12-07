import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import { ChatUser } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';

export interface ChatUserState extends EntityState<any> {
  user?: ChatUser;
}

export const chatUserAdapter = createEntityAdapter<ChatUser>();

export const intialChatUserState =
  chatUserAdapter.getInitialState<ChatUserState>({
    entities: {},
    ids: [],
  });

export const CHAT_USER_STATE_KEY = 'chatUser';

export const getChatUserState =
  createFeatureSelector<ChatUserState>(CHAT_USER_STATE_KEY);
