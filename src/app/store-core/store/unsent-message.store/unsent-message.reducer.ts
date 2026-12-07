import { createReducer, on } from '@ngrx/store';
import {
  unsentMessageAdapter,
  intialUnsentMessageState,
} from './unsent-message.state';
import * as UnsentMessageAction from './unsent-message.action';

export const unsentMessageReducer = createReducer(
  intialUnsentMessageState,
  on(UnsentMessageAction.saveMessage, (state, { message }) => {
    const chat = state.entities[message.chatId];
    if (chat) {
      return unsentMessageAdapter.updateOne(
        {
          changes: { ...chat, messages: [message, ...chat.messages] },
          id: chat.id,
        },
        { ...state }
      );
    }

    return unsentMessageAdapter.addOne(
      { id: message.chatId, messages: [message] },
      state
    );
  }),
  on(UnsentMessageAction.removeMessage, (state, { id, messageId }) => {
    const chat = state.entities[id];

    if (chat) {
      return unsentMessageAdapter.updateOne(
        {
          changes: {
            ...chat,
            messages: chat.messages.filter((d) => d.id !== messageId),
          },
          id: chat.id,
        },
        { ...state }
      );
    }
    return state;
  })
);
