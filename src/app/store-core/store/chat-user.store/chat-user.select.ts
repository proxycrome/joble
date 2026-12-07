import { createSelector } from '@ngrx/store';
import { getChatUserState } from './chat-user.state';

export const selectChatUser = createSelector(
  getChatUserState,
  (state) => state.user
);
