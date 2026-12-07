import { Update } from '@ngrx/entity';
import { createAction, props } from '@ngrx/store';
import {
  ChatAgentConversation,
  ChatAgentConversationRequest,
  ChatAgentMessage,
  ChatAgentMessageRequest,
} from 'src/app/suite/features/shared/models/ai-agent/chat-agent.interfaces';

const SOURCE = `[Chat Agent Conversation]`;
export const fetchChatAgentConversations = createAction(
  `${SOURCE} fetch chat agent conversations`,
  props<{
    skip: number;
    limit: number;
    filters: {
      status?: 'active' | 'inactive';
      search_title?: string;
      search_content?: string;
    };
  }>()
);

export const fetchChatAgentConversationsSuccess = createAction(
  `${SOURCE} fetch chat agent conversations success`,
  props<{ conversations: ChatAgentConversation[] }>()
);

export const fetchChatAgentConversationsFailure = createAction(
  `${SOURCE} fetch chat agent conversations failure`,
  props<{ error: string }>()
);

export const fetchChatAgentConversationById = createAction(
  `${SOURCE} fetch chat agent conversation by id`,
  props<{ id: string }>()
);

export const fetchChatAgentConversationByIdSuccess = createAction(
  `${SOURCE} fetch chat agent conversation by id success`,
  props<{ conversation: ChatAgentConversation | null; id: string }>()
);

export const fetchChatAgentConversationByIdFailure = createAction(
  `${SOURCE} fetch chat agent conversation by id failure`,
  props<{ error: string }>()
);

export const createChatAgentConversation = createAction(
  `${SOURCE} create chat agent conversation`,
  props<{ request: ChatAgentConversationRequest }>()
);

export const createChatAgentConversationSuccess = createAction(
  `${SOURCE} create chat agent conversations success`,
  props<{ conversation: ChatAgentConversation }>()
);

export const createChatAgentConversationFailure = createAction(
  `${SOURCE} create chat agent conversation failure`,
  props<{ error: string }>()
);

export const sendChatAgentConversationMessage = createAction(
  `${SOURCE} send chat agent conversation message`,
  props<{ request: ChatAgentMessageRequest }>()
);

export const sendChatAgentConversationMessageSuccess = createAction(
  `${SOURCE} send chat agent conversation message success`,
  props<{ message: ChatAgentMessage; conversation_id: string }>()
);

export const sendChatAgentConversationMessageFailure = createAction(
  `${SOURCE} add chat agent conversation message failure`,
  props<{ error: string }>()
);

export const addChatAgentConversationPrompt = createAction(
  `${SOURCE} add chat agent conversation prompt`,
  props<{ message: string; conversation_id: string }>()
);

export const clearConversations = createAction(
  `${SOURCE} clear chat agent conversations`
);

export const deleteChatAgentConversation = createAction(
  `${SOURCE} delete chat agent conversation`,
  props<{ id: string }>()
);

export const deleteChatAgentConversationSuccess = createAction(
  `${SOURCE} delete chat agent conversations success`,
  props<{ id: string }>()
);

export const deleteChatAgentConversationFailure = createAction(
  `${SOURCE} delete chat agent conversation failure`,
  props<{ error: string }>()
);

export const updateChatAgentConversation = createAction(
  `${SOURCE} update chat agent conversation`,
  props<{ update: Update<ChatAgentConversation> }>()
);
