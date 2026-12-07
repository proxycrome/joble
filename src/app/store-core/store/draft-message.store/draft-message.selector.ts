import { createSelector } from '@ngrx/store';
import {
  draftMessageAdapter,
  getDraftMessageState,
} from './draft-message.state';

const { selectAll } = draftMessageAdapter.getSelectors();

export const selectAllDraftMessages = createSelector(
  selectAll,
  (messages) => messages
);

export const selectDraftMessageById = (id: string) =>
  createSelector(getDraftMessageState, (state) => {
    return state.entities[id];
  });
