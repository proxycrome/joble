import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeatureSelector } from '@ngrx/store';
import { ChatAgentMessage } from 'src/app/suite/features/shared/models/ai-agent/chat-agent.interfaces';

export interface ChatAgentMessageState extends EntityState<ChatAgentMessage> {}

export const chatAgentMessageAdapter = createEntityAdapter<ChatAgentMessage>({
  selectId: (message) => message.id,
});

export const initialChatAgentMessageState =
  chatAgentMessageAdapter.getInitialState<ChatAgentMessageState>({
    entities: {},
    ids: [],
  });

export const CHAT_AGENT_MESSAGE_STATE_KEY = 'chatAgentMessages';

export const chatAgentMessageFeature =
  createFeatureSelector<ChatAgentMessageState>(CHAT_AGENT_MESSAGE_STATE_KEY);
