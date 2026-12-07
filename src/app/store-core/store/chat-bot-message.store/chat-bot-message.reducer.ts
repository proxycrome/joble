import { createReducer, on } from '@ngrx/store';
import {
  chatBotMessageAdapter,
  initialchatBotState,
  selectAll,
} from './chat-bot-message.state';
import * as ChatBotMessageActions from './chat-bot-message.action';
import { Update } from '@ngrx/entity';
import { ChatBotMessage } from 'src/app/suite/features/shared/models/chat/chat-bot';
import * as moment from 'moment';

export const chatBotMessageReducer = createReducer(
  initialchatBotState,
  on(ChatBotMessageActions.addChatBotMessages, (state, { messages }) => {
    return chatBotMessageAdapter.addMany(messages, { ...state });
  }),
  on(ChatBotMessageActions.addChatBotMessage, (state, { message }) => {
    if (message.message) {
      const timestamp = moment(message.timestamp)
        .local()
        .format('YYYY-MM-DD HH:mm:ss');
      const newMessage = { ...message, timestamp };
      return chatBotMessageAdapter.setAll([newMessage, ...selectAll(state)], {
        ...state,
      });
    }
    return { ...state, isStreaming: false };
  }),
  // on(ChatBotMessageActions.updateChatBotMessage, (state, { message }) => {
  //   if (message.message) {
  //     const messageId = message.message_id!;
  //     const oldMessage = state.entities[messageId];

  //     if (oldMessage) {
  //       const update: Update<ChatBotMessage> = {
  //         changes: {
  //           ...message,
  //           message: `${oldMessage.message}${message.message}`,
  //         },
  //         id: messageId,
  //       };
  //       return chatBotMessageAdapter.updateOne(update, {
  //         ...state,
  //         isStreaming: true,
  //       });
  //     }

  //     return chatBotMessageAdapter.setAll([message, ...selectAll(state)], {
  //       ...state,
  //     });
  //   }

  //   return { ...state, isStreaming: false };
  // }),
  on(ChatBotMessageActions.updateBotState, (state, { isStreaming }) => {
    return { ...state, isStreaming };
  }),
  on(ChatBotMessageActions.clearChatBotMessages, (state) => {
    return chatBotMessageAdapter.removeAll({
      ...state,
      isDataLoaded: false,
      isLoading: false,
      isStreaming: false,
      pageNumber: 0,
      pageSize: 20,
    });
  })
);
