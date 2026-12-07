import { createAction, props } from '@ngrx/store';
import { ChatMessage } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';

const ACTION_SOURCE = '[Chat Unsent Message]';

export const saveMessage = createAction(
  `${ACTION_SOURCE} - save message`,
  props<{ message: ChatMessage }>()
);

export const removeMessage = createAction(
  `${ACTION_SOURCE} - remove message`,
  props<{ id: string; messageId: string }>()
);
