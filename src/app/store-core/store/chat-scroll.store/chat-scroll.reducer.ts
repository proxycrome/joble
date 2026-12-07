import { createReducer, on } from '@ngrx/store';
import { chatScrollAdapter, intialChatScrollState } from './chat-scroll.state';
import { addScroll, removeScroll } from './chat-scroll.action';

export const chatScrollReducer = createReducer(
  intialChatScrollState,
  on(addScroll, (state, { scroll }) => {
    const existing = state.entities[scroll.chatId];
    if (existing) {
      return chatScrollAdapter.updateOne(
        { changes: scroll, id: scroll.chatId },
        state
      );
    }
    return chatScrollAdapter.addOne(scroll, state);
  }),
  on(removeScroll, (state, { chatId }) => {
    return chatScrollAdapter.removeOne(chatId, state);
  })
);
