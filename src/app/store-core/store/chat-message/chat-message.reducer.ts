import { createReducer, on } from '@ngrx/store';
import * as ChatMessageActions from './chat-message.actions';
import { initialMessageState, messageAdapter } from './chat-message.state';
import { ChatMessageDeliveryStatus } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import moment from 'moment';

export const chatMessageReducer = createReducer(
  initialMessageState,
  on(ChatMessageActions.addMessage, (state, { message }) => {
    return messageAdapter.addOne(
      { ...message, date: moment(message.createdAt).format('YYYY-MM-DD') },
      { ...state }
    );
  }),
  on(ChatMessageActions.addMessages, (state, { messages }) => {
    return messageAdapter.addMany(
      messages.map((message) => ({
        ...message,
        date: moment(message.createdAt).format('YYYY-MM-DD'),
      })),
      { ...state }
    );
  }),
  on(ChatMessageActions.updateMessage, (state, { message }) => {
    return messageAdapter.updateOne(
      {
        changes: {
          ...message,
          date: moment(message.createdAt).format('YYYY-MM-DD'),
        },
        id: message.id!,
      },
      { ...state }
    );
  }),
  on(ChatMessageActions.clearAllMessages, (state) => {
    return messageAdapter.removeAll(state);
  }),
  on(ChatMessageActions.addOrUpdateMessage, (state, { message }) => {
    const undeliveredMessage = state.entities[message.fID!];
    if (undeliveredMessage) {
      return messageAdapter.updateOne(
        {
          changes: {
            ...message,
            deliveryStatus: ChatMessageDeliveryStatus.Delivered,
          },
          id: message.fID!,
        },
        state
      );
    }
    return messageAdapter.addOne({ ...message }, { ...state });
  }),
  on(ChatMessageActions.removeMessage, (state, { id }) => {
    if (!state.entities[id]) return state;
    return messageAdapter.removeOne(id, { ...state });
  }),
  on(ChatMessageActions.updateUnsentMessage, (state, { message }) => {
    const undeliveredMessage = state.entities[message.fID!];
    if (undeliveredMessage) {
      return messageAdapter.updateOne(
        {
          changes: {
            ...message,
            _id: message.id,
            id: message.fID,
            deliveryStatus: ChatMessageDeliveryStatus.Delivered,
          },
          id: message.fID!,
        },
        state
      );
    }
    return state;
  }),
  on(ChatMessageActions.togglePinMessage, (state, { id, isPinned }) => {
    const message = state.entities[id];
    isPinned = isPinned ?? message ? !message?.isPinned : false;
    return messageAdapter.updateOne({ changes: { isPinned }, id }, state);
  })
);
