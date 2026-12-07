import { createSelector } from '@ngrx/store';
import {
  chatAgentMessageAdapter,
  chatAgentMessageFeature,
} from './ai-chat-agent-message.state';

const { selectAll, selectEntities } = chatAgentMessageAdapter.getSelectors();

export const selectAllChatAgentMessages = createSelector(
  chatAgentMessageFeature,
  selectAll
);

export const selectChatAgentMessageEntities = createSelector(
  chatAgentMessageFeature,
  selectEntities
);

export const selectChatAgentMessageById = (id: string) =>
  createSelector(selectChatAgentMessageEntities, (entities) => entities[id]);

export const selectChatAgentMessagesByConversationId = (
  conversationId: string
) =>
  createSelector(selectAllChatAgentMessages, (messages) =>
    messages.filter((d) => d.conversationId === conversationId)
  );
