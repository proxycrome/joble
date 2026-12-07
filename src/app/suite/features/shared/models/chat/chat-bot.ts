export enum CHAT_BOT_EVENTS {
  GREETINGS = 'britney.greetings',
  NEW_MESSAGE = 'britney.new_message',
  HISTORY = 'britney.message_history',
  UNKNOWN_ERROR = 'britney.unknown_error',
  USER_NEW_MESSAGE = 'user.new_message',
  MESSAGE_FORMAT_ERROR = 'britney.message_format_error',
  ACTION_RESPONSE = 'britney.action_response',
}

export enum CHAT_BOT_ACTIONS {
  CREATE_MEETING = 'create_meeting',
  CREATE_TODO = 'create_todo',
}

export interface ChatBotResponse {
  event: CHAT_BOT_EVENTS;
  message?: string;
  messages?: string;
  sender: string;
  full_name: string;
}

export interface ChatBotMessageText {
  text: string;
}

export interface ChatBotAction {
  toolUse: ChatBotActionTool;
}

export interface ChatBotActionTool {
  toolUseId: string;
  name: CHAT_BOT_ACTIONS;
  input: ChatBotActionMeeting | ChatBotActionTodo;
}

export interface ChatBotActionMeeting {
  /** JSON string */
  participants_emails: string;
  title: string;
  datetime: string;
  duration: number;
  rtcId?: string;
}

export interface ChatBotActionMeetingDetails {
  meeting_created: boolean;
  meeting_id: string;
  meeting_url: string;
}

export interface ChatBotActionTodo {
  assignees: string[];
  due_date: string;
  priority: string;
  title: string;
}

export interface ChatBotMessageEvent {
  name: CHAT_BOT_EVENTS;
  actions?: ChatBotAction[];
  other_details?: ChatBotActionMeetingDetails;
}

export interface ChatBotMessage {
  sender: string;
  message_id: string;
  event: ChatBotMessageEvent;
  message: ChatBotMessageText | ChatBotMessageText[];
  full_name: string;
  sender_full_name: string;
  sender_name: string;
  picture: string;
  timestamp: string;
}

export interface ChatBotPayload {
  event?: CHAT_BOT_EVENTS;
  message: string;
  streaming_enabled: boolean;
  use_history?: boolean;
}

export enum ChatSocketStatus {
  DISCONNECTED,
  CONNECTING,
  RECONNECTING,
  CONNECTED,
}
