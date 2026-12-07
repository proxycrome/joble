import { createReducer, on } from '@ngrx/store';
import { chatUserAdapter, intialChatUserState } from './chat-user.state';
import * as ChatUserActions from './chat-user.actions';

export const chatUserReducer = createReducer(
  intialChatUserState,
  on(ChatUserActions.setChatUser, (state, { user }) => {
    return { ...state, user };
  }),
  on(ChatUserActions.updateChatUser, (state, { user }) => {
    return { ...state, user };
  })
);
