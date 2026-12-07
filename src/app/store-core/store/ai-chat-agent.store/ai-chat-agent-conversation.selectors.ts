import { createSelector } from '@ngrx/store';
import {
  chatAgentConversationAdapter,
  chatAgentConversationFeature,
} from './ai-chat-agent-conversation.state';

const { selectAll, selectEntities } =
  chatAgentConversationAdapter.getSelectors();

export const selectAllChatAgentConversations = createSelector(
  chatAgentConversationFeature,
  selectAll
);

export const selectChatAgentConversationEntities = createSelector(
  chatAgentConversationFeature,
  selectEntities
);

export const selectChatAgentConversationById = (id: string) =>
  createSelector(
    selectChatAgentConversationEntities,
    (entities) => entities[id]
  );
