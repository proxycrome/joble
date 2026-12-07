import { createAction, props } from '@ngrx/store';
import { ChatScroll } from 'src/app/suite/features/shared/models/chat';

const ACTION_SOURCE = '[Chat Scroll]';

export const addScroll = createAction(
  `${ACTION_SOURCE} add scroll`,
  props<{ scroll: ChatScroll }>()
);

export const removeScroll = createAction(
  `${ACTION_SOURCE} remove scroll`,
  props<{ chatId: string }>()
);
