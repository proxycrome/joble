import { createReducer, on } from '@ngrx/store';
import {
  draftMessageAdapter,
  intialDraftMessageState,
} from './draft-message.state';
import * as DraftMessageAction from './draft-message.action';

export const chatDraftReducer = createReducer(
  intialDraftMessageState,
  on(DraftMessageAction.saveMessageAsDraft, (state, { message }) => {
    const existMessage = state.entities[message.chatId];
    if (existMessage) {
      return draftMessageAdapter.updateOne(
        { changes: { ...message }, id: message.chatId },
        state
      );
    }
    return draftMessageAdapter.addOne(message, state);
  }),
  on(DraftMessageAction.removeMessageFromDraft, (state, { id }) => {
    return draftMessageAdapter.removeOne(id, state);
  })
);
