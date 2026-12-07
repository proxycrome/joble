import { createAction, props } from '@ngrx/store';
import { ChatFile } from 'src/app/suite/features/shared/models/chat';

const ACTION_SOURCE = '[Chat File]';

export const fetchUserChatFiles = createAction(
  `${ACTION_SOURCE} Get user chat files`,
  props<{ chatId: string; userId: string }>()
);

export const fetchUserChatFilesSuccess = createAction(
  `${ACTION_SOURCE} Get user chat files success`,
  props<{ response: ChatFile[] }>()
);

export const fetchUserChatFilesFailure = createAction(
  `${ACTION_SOURCE} Get user chat files error`,
  props<{ err: any }>()
);

export const fetchChatFiles = createAction(
  `${ACTION_SOURCE} Get chat files`,
  props<{ chatId: string }>()
);

export const fetchChatFilesSuccess = createAction(
  `${ACTION_SOURCE} Get chat files success`,
  props<{ response: ChatFile[] }>()
);

export const fetchChatFilesFailure = createAction(
  `${ACTION_SOURCE} Get chat files error`,
  props<{ err: any }>()
);
