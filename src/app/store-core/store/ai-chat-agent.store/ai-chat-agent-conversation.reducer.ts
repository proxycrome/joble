import { createReducer, on } from '@ngrx/store';
import {
  chatAgentConversationAdapter,
  initialChatAgentConversationState,
} from './ai-chat-agent-conversation.state';
import {
  sendChatAgentConversationMessage,
  sendChatAgentConversationMessageFailure,
  sendChatAgentConversationMessageSuccess,
  clearConversations,
  createChatAgentConversation,
  createChatAgentConversationFailure,
  createChatAgentConversationSuccess,
  fetchChatAgentConversationById,
  fetchChatAgentConversationByIdFailure,
  fetchChatAgentConversationByIdSuccess,
  fetchChatAgentConversations,
  fetchChatAgentConversationsFailure,
  fetchChatAgentConversationsSuccess,
  addChatAgentConversationPrompt,
  deleteChatAgentConversation,
  deleteChatAgentConversationSuccess,
  deleteChatAgentConversationFailure,
  updateChatAgentConversation,
} from './ai-chat-agent-conversation.actions';
import { Update } from '@ngrx/entity';
import { ChatAgentConversation } from 'src/app/suite/features/shared/models/ai-agent/chat-agent.interfaces';
import { v4 as uuid } from 'uuid';
import { ISO_DATETIME_FORMAT } from 'src/app/suite/features/shared/constants/calendar';
import moment from 'moment';

export const chatAgentConversationReducer = createReducer(
  initialChatAgentConversationState,
  on(fetchChatAgentConversations, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(fetchChatAgentConversationsSuccess, (state, { conversations }) => {
    const updates: Update<ChatAgentConversation>[] = conversations
      .filter((d) => !!state.entities[d.id])
      .map((d) => ({
        id: d.id,
        changes: { ...d, messages: d.messages || [] },
      }));
    const newData = conversations
      .filter((d) => !state.entities[d.id])
      .map((d) => ({ ...d, messages: d.messages || [] }));

    if (updates.length) {
      state = chatAgentConversationAdapter.updateMany(updates, { ...state });
    }
    return chatAgentConversationAdapter.addMany(newData, { ...state });
  }),
  on(fetchChatAgentConversationsFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),
  on(fetchChatAgentConversationById, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(fetchChatAgentConversationByIdSuccess, (state, { conversation, id }) => {
    if (conversation) {
      if (state.entities[id]) {
        return chatAgentConversationAdapter.updateOne(
          { id, changes: conversation },
          { ...state }
        );
      }
      return chatAgentConversationAdapter.addOne(conversation, { ...state });
    }
    return chatAgentConversationAdapter.removeOne(id, { ...state });
  }),
  on(fetchChatAgentConversationByIdFailure, (state, { error }) => ({
    ...state,
    error,
  })),
  on(createChatAgentConversation, (state) => ({ ...state, error: null })),
  on(createChatAgentConversationSuccess, (state, { conversation }) => {
    return chatAgentConversationAdapter.addOne(conversation, { ...state });
  }),
  on(createChatAgentConversationFailure, (state, { error }) => ({
    ...state,
    error,
  })),
  on(sendChatAgentConversationMessage, (state) => ({ ...state, error: null })),
  on(
    sendChatAgentConversationMessageSuccess,
    (state, { message, conversation_id }) => {
      const conversation = state.entities[conversation_id];
      if (conversation) {
        return chatAgentConversationAdapter.updateOne(
          {
            id: conversation.id,
            changes: {
              ...conversation,
              messages: [...(conversation.messages || []), message],
            },
          },
          { ...state }
        );
      }
      return { ...state };
    }
  ),
  on(sendChatAgentConversationMessageFailure, (state, { error }) => ({
    ...state,
    error,
  })),
  // on(addChatAgentConversationPrompt, (state, { message, conversation_id }) => {
  //   const conversation = state.entities[conversation_id];

  //   if (conversation) {
  //     return chatAgentConversationAdapter.updateOne(
  //       {
  //         id: conversation.id,
  //         changes: {
  //           ...conversation,
  //           messages: [
  //             ...(conversation.messages || []),
  //             {
  //               content: message,
  //               created_at: moment().format(ISO_DATETIME_FORMAT),
  //               id: uuid(),
  //               role: 'user',
  //               sources: [],
  //             },
  //           ],
  //         },
  //       },
  //       { ...state }
  //     );
  //   }
  //   return { ...state };
  // }),
  on(deleteChatAgentConversation, (state) => {
    return { ...state, error: null };
  }),
  on(deleteChatAgentConversationSuccess, (state, { id }) => {
    return chatAgentConversationAdapter.removeOne(id, { ...state });
  }),
  on(deleteChatAgentConversationFailure, (state, { error }) => {
    return { ...state, error };
  }),
  on(clearConversations, (state) =>
    chatAgentConversationAdapter.removeAll(state)
  ),
  on(updateChatAgentConversation, (state, { update }) =>
    chatAgentConversationAdapter.updateOne(update, state)
  )
);
