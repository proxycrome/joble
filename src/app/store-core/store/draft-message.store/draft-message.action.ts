import { createAction, props } from '@ngrx/store';
import { DraftChatMessage } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';

const ACTION_SOURCE = '[Chat Draft]';

export const saveMessageAsDraft = createAction(
  `${ACTION_SOURCE} - save message as draft`,
  props<{ message: DraftChatMessage }>()
);

export const removeMessageFromDraft = createAction(
  `${ACTION_SOURCE} - remove message from draft`,
  props<{ id: string }>()
);
