import { createSelector } from '@ngrx/store';
import { chatScrollAdapter, getChatScrollState } from './chat-scroll.state';

const { selectAll, selectEntities } = chatScrollAdapter.getSelectors();

export const selectChatScrollEntities = createSelector(
  selectEntities,
  (entities) => entities
);

export const selectAllChatScrolls = createSelector(
  selectAll,
  (scrolls) => scrolls
);

export const selectChatScrollById = (chatId: string) =>
  createSelector(getChatScrollState, (state) => {
    return state.entities[chatId];
  });
