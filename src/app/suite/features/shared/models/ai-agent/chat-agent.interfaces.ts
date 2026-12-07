export interface ChatAgentConversationRequest {
  user_id: string;
  business_id: string;
  title: string;
}

export interface ChatAgentConversation {
  id: string;
  title: string;
  status: 'active' | 'inactive';
  message_count: number;
  created_at: string;
  updated_at: string;
  last_message_at: string;
  messages: ChatAgentMessage[];
}

export interface ChatAgentMessageRequest {
  message: string;
  conversation_id: string;
  stream: boolean;
  include_sources: boolean;
  max_tokens: number;
  temperature: number;
}

export interface ChatAgentMessageResponse {
  response: string;
  conversation_id: string;
  sources: any[];
  response_time: string | null;
  token_usage: any;
}

export interface ChatAgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  message_metadata?: any;
  created_at: string;
  sources: any[];
  conversationId: string;
}

export interface ChatAgentDocumentUploadResponse {
  errors: any[];
  failed_uploads: number;
  successful_uploads: number;
  total_files: number;
  uploaded_documents: ChatAgentDocument[];
}

export interface ChatAgentDocument {
  id: string;
  filename: string;
  original_filename: string;
  content_type: string;
  size: number;
  status: 'pending' | 'active';
  tags: string[];
  metadata: any;
  created_at: string;
  updated_at: string;
  processed_at: any;
  error_message: any;
}

export interface DeleteChatAgentConversationRequest {
  user_id: string;
  business_id: string;
  conversation_id: string;
}
