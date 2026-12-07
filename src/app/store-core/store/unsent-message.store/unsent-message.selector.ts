import { createSelector } from '@ngrx/store';
import {
  unsentMessageAdapter,
  getUnsentMessageState,
} from './unsent-message.state';

const { selectAll } = unsentMessageAdapter.getSelectors();

export const selectAllUnsentMessages = createSelector(
  selectAll,
  (messages) => messages
);

export const selectUnsentMessagesByChatId = (id: string) =>
  createSelector(getUnsentMessageState, (state) => {
    return state.entities[id]?.messages ?? [];
  });
