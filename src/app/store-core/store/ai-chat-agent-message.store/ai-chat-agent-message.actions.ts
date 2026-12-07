import { createAction, props } from '@ngrx/store';
import { ChatAgentMessage } from 'src/app/suite/features/shared/models/ai-agent/chat-agent.interfaces';

const SOURCE = '[Chat Agent Message]';

export const addChatAgentMessages = createAction(
  `${SOURCE} add chat agent messages`,
  props<{ messages: ChatAgentMessage[]; conversationId: string }>()
);

export const addChatAgentMessage = createAction(
  `${SOURCE} add chat agent message`,
  props<{ message: ChatAgentMessage }>()
);

export const addChatAgentMessagePrompt = createAction(
  `${SOURCE} add chat agent message prompt`,
  props<{ content: string; conversationId: string }>()
);

export const clearChatAgentMessages = createAction(
  `${SOURCE} clear all chat agent messages`
);
