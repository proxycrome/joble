import { createReducer, on } from '@ngrx/store';
import {
  chatAgentMessageAdapter,
  initialChatAgentMessageState,
} from './ai-chat-agent-message.state';
import {
  addChatAgentMessage,
  addChatAgentMessagePrompt,
  addChatAgentMessages,
  clearChatAgentMessages,
} from './ai-chat-agent-message.actions';
import moment from 'moment';
import { ISO_DATETIME_FORMAT } from 'src/app/suite/features/shared/constants/calendar';
import { v4 as uuid } from 'uuid';

export const chatAgentMessageReducer = createReducer(
  initialChatAgentMessageState,
  on(addChatAgentMessages, (state, { messages, conversationId }) => {
    return chatAgentMessageAdapter.addMany(
      messages.map((d) => ({ ...d, conversationId })),
      { ...state }
    );
  }),
  on(addChatAgentMessage, (state, { message }) => {
    return chatAgentMessageAdapter.addOne(message, { ...state });
  }),
  on(addChatAgentMessagePrompt, (state, { content, conversationId }) => {
    return chatAgentMessageAdapter.addOne(
      {
        content,
        created_at: moment().format(ISO_DATETIME_FORMAT),
        id: uuid(),
        role: 'user',
        sources: [],
        conversationId,
      },
      { ...state }
    );
  }),
  on(clearChatAgentMessages, (state) => {
    return chatAgentMessageAdapter.removeAll({ ...state });
  })
);
