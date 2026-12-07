import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import { ChatAgentConversation } from 'src/app/suite/features/shared/models/ai-agent/chat-agent.interfaces';

export interface ChatAgentConversationState
  extends EntityState<ChatAgentConversation> {
  loading: boolean;
  error: string | null;
}

export const chatAgentConversationAdapter =
  createEntityAdapter<ChatAgentConversation>({
    selectId: (conversation) => conversation.id,
  });

export const initialChatAgentConversationState =
  chatAgentConversationAdapter.getInitialState<ChatAgentConversationState>({
    entities: {},
    ids: [],
    loading: false,
    error: null,
  });

export const CHAT_AGENT_CONVERSATION_STATE_KEY = 'chatAgentConversations';

export const chatAgentConversationFeature =
  createFeatureSelector<ChatAgentConversationState>(
    CHAT_AGENT_CONVERSATION_STATE_KEY
  );
