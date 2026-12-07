import { createAction, props } from '@ngrx/store';
import { ChatSidebar } from 'src/app/suite/features/shared/models/chat';

const ACTION_SOURCE = '[Chat Sidebar]';

export const addToSidebar = createAction(
  `${ACTION_SOURCE} Add tab to sidebar`,
  props<{ sidebar: ChatSidebar }>()
);

export const removeFromSidebar = createAction(
  `${ACTION_SOURCE} Remove tab from sidebar`,
  props<{ id: string }>()
);
