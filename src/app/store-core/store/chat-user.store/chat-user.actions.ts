import { Update } from '@ngrx/entity';
import { createAction, props } from '@ngrx/store';
import { ChatUser } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';

const ACTION_SOURCE = '[CHAT_USER]';
export const setChatUser = createAction(
  `${ACTION_SOURCE} - set chat user`,
  props<{ user: ChatUser }>()
);

export const updateChatUser = createAction(
  `${ACTION_SOURCE} - update chat user`,
  props<{ user: ChatUser }>()
);
