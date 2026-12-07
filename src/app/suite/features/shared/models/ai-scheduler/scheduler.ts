// export enum CHAT_BOT_EVENTS {
export enum SCHEDULER_EVENTS {
    GREETINGS = 'britney.greetings',
    NEW_MESSAGE = 'britney.new_message',
    HISTORY = 'britney.message_history',
    UNKNOWN_ERROR = 'britney.unknown_error',
    USER_NEW_MESSAGE = 'user.new_message',
    MESSAGE_FORMAT_ERROR = 'britney.message_format_error',
    ACTION_RESPONSE = 'britney.action_response'
}


export enum SCHEDULER_ACTIONS {
  CREATE_MEETING = 'create_meeting',
  CREATE_TODO = 'create_todo',
}
  
//   export interface ChatBotResponse {
  
export interface SchedulerResponse {
  event: SCHEDULER_EVENTS;
  message?: string;
  messages?: string;
  sender: string;
  full_name: string;
}




export interface SchedulerMessageText {
  text: string;
}

export interface SchedulerAction {
  toolUse: SchedulerActionTool;
}

export interface SchedulerActionTool {
  toolUseId: string;
  name: SCHEDULER_ACTIONS;
  input: SchedulerActionMeeting | SchedulerActionTodo;
}

export interface SchedulerActionMeeting {
  /** JSON string */
  participants_emails: string;
  title: string;
  datetime: string;
  duration: number;
  rtcId?: string;
}

export interface SchedulerActionMeetingDetails {
  meeting_created: boolean;
  meeting_id: string;
  meeting_url: string;
}

export interface SchedulerActionTodo {
  assignees: string[];
  due_date: string;
  priority: string;
  title: string;
}

export interface SchedulerMessageEvent {
  name: SCHEDULER_EVENTS;
  actions?: SchedulerAction[];
  other_details?: SchedulerActionMeetingDetails;
}

export interface SchedulerMessage {
  sender: string;
  message_id: string;
  event: SchedulerMessageEvent;
  message: SchedulerMessageText | SchedulerMessageText[];
  full_name: string;
  sender_full_name: string;
  sender_name: string;
  picture: string;
  timestamp: string;
}

export interface ChatBotPayload {
  event?: SCHEDULER_EVENTS;
  message: string;
  streaming_enabled: boolean;
  use_history?: boolean;
}




// export interface SchedulerMessage {
//     event: SchedulerEvent;
//     message_id?: string;
//     user?: string;
//     message?: string;
//     isStreaming?: boolean;
//     is_system_message?: boolean;
//     sender?: any;
//     timestamp: string;
//     status?: boolean;
//     streaming_enabled?: boolean;
// }
  
//   export interface ChatBotPayload {
  export interface SchedulerPayload {
    event?: SCHEDULER_EVENTS;
    message: string;
    streaming_enabled: boolean;
    use_history?: boolean;
    participants_list?: any;
  }
  
//   export enum ChatSocketStatus {
  export enum SchedulerSocketStatus {
    DISCONNECTED,
    CONNECTING,
    RECONNECTING,
    CONNECTED,
  }
