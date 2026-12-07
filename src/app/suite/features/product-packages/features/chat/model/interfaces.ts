import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';
import { CustomFile } from '../../../../shared/components/text-editor/components/editor/editor.component';
import { ActivityTypes } from './activity';
import {
  WikiFile,
  WikiFileType,
} from 'src/app/suite/features/shared/models/wiki';
export interface CreateChat {
  name?: string;
  createdBy: string;
  description?: string;
  isArchived?: boolean;
  users?: string[];
  jobProUserIds: string[];
  tenantId: string;
  createdAt?: Date;
  updatedAt?: Date;
  emails?: string[];
  chatType: CHAT_TYPE;
  isPrivate: boolean;
}
export interface Chat {
  profilePictureUrl?: string;
  colorPreference?: string;
  name?: string;
  createdBy: ChatUser;
  description?: string;
  isArchived?: boolean;
  users?: ChatUser[];
  jobProUserIds: string[];
  tenantId: string;
  createdAt?: Date;
  updatedAt?: Date;
  isPrivate?: boolean;
  archivedBy?: string;
  chatType: CHAT_TYPE;
  id?: string;
  isGeneral?: boolean;
  pageNumber?: number;
  unReadMessageCount?: number;
  lastMessage?: ChatMessage;
  loadedMessages?: ChatMessage[];
  messageCount?: number;
  typingUser?: TypingUser;
  allowNotifications?: boolean;
  lastMessageTimestamp?: number;
  showEmojiPicker?: boolean;
  selectedFiles?: Array<any>;
  blobUrl?: any;
  progress?: number;
  content?: string;
  isRecording?: boolean;
  emails?: string[];
  files?: FileDto[];
  isPinned: boolean;
  pinnedBy: string | null;
}

export interface ChatUser {
  jobProUserId: string;
  username: string;
  tenantId: string[];
  chats?: string[];
  colorPreference?: string;
  id?: string;
  email?: string;
  status?: USER_STATUSES;
}
export interface ChatMessageDto {
  chatId: string;
  sender: string; //ChatUser;
  text?: string;
  files?: FileDto[];
  mentions?: string[];
  parentId?: string;
  isFirstChatMessage?: boolean;
  isDeleted?: boolean;
  messageType?: MESSAGE_TYPE;
  callDuration?: number;
  callType?: string;
  subdomain?: string;
  senderJobProUserId?: string;
  fID?: string;
}

export interface ChatMessage {
  showAvatar?: boolean;
  status?: string;
  chatId: string | any;
  sender: ChatUser;
  text?: string;
  files?: FileDto[];
  mentions?: string[];
  reactions?: { userId: string; jobProUserId: string; reaction: string }[];
  isPinned?: boolean;
  pinnedBy?: string;
  createdAt?: Date;
  updatedAt?: Date;
  isFirstChatMessage?: boolean;
  isDeleted?: boolean;
  isEdited?: boolean;
  messageType?: MESSAGE_TYPE;
  callDuration?: number;
  callType?: string;
  readBy?: string[];
  parentId?: string;
  callId?: string;
  callStatus?: string;
  addedJobProUserIds?: string[];
  id?: string;
  _id?: string;
  activityType?: ActivityTypes;
  chat?: Chat;
  isSystemGenerated?: boolean;
  senderJobProUserId?: string;
  deliveryStatus?: ChatMessageDeliveryStatus;
  fID?: string;
  date?: string;
  isForwarded?: boolean;
}

export interface TypingUser {
  isTyping: boolean;
  chatId: string;
  userId: string;
  username: string;
}
export interface CreateChatUser {
  tenantId: string;
  jobProUserId: string;
}

export interface JobleServiceUserEvent {
  TenantId: string;
  Id: string;
}

export interface Reaction {
  userId: string;
  reaction: string;
}

export interface FileDto {
  type: string;
  size: number;
  url: string;
  originalname: string;
  filename: string;
  id?: string;
}
export interface ChatPayload {
  data: any;
  event: CHAT_EVENTS;
  error?: any;
}

export interface ChatCall {
  meetingId: string;
  title: string;
  name: string;
  callerId: string;
  callerName: string;
  callerSocket: string;
  type: CHAT_CALL_TYPE;
  format: CHAT_CALL_FORMAT;
  status?: CHAT_CALL_STATUS;
  profilePictureUrl?: string;
  autoJoin?: boolean;
  callId?: string;
  callerJobProUserId?: string;
  messageId?: string;
  participants: string[];
}

export enum CHAT_CALL_FORMAT {
  VIDEO = 'video',
  AUDIO = 'audio',
}

export enum CHAT_CALL_TYPE {
  DM = 'dm',
  GROUP = 'group',
  CIRCLE = 'circle',
}

export enum CHAT_CALL_STATUS {
  IN_ACTIVE = 'in-active',
  ACCEPTED = 'accepted',
  DECLINED = 'declined',
  RINGING = 'ringing',
  MISSED = 'missed',
  ENDED = 'ended',
  IN_PROGRESS = 'in-progress',
  INITIATE_CALL = 'INITIATE_CALL',
}

export interface Dialog {
  sender: ChatUser;
  mentions: string[];
  text: string;
  content: string | undefined;
  tenantId: string;
  is_private: boolean;
  files: FileDto[];
  tmpFiles: FileDto[];
  chatId: Chat;
  parentId: any;
  readBy: any[];
  messageType: string;
  createdAt: string;
  updatedAt: string;
  __enc_text: boolean;
  id: string;
  replies: Dialog[];
  showReplyField: boolean;
  showEmojiPicker?: boolean;
  selectedFiles: CustomFile[];
  blobUrl: any;
  isRecording: boolean;
  progress: number | null;
}

export interface DialogUser {
  username: string;
  email: any;
  colorPreference: string;
  companyId: string;
  tenantId: string;
  id: string;
}

export const CHAT_EVENT = 'chat-event';

export enum CHAT_EVENTS {
  GET_CHATS_WITH_UNREAD_COUNT = 'GET_CHATS_WITH_UNREAD_COUNT',
  GET_CHAT_MESSAGES = 'GET_CHAT_MESSAGES',
  GET_CHAT_PAGINATED_MESSAGES = 'GET_CHAT_PAGINATED_MESSAGES',
  NEW_MESSAGE = 'NEW_MESSAGE',
  UPDATE_MESSAGE = 'UPDATE_MESSAGE',
  DELETE_MESSAGE = 'DELETE_MESSAGE',
  PIN_UNPIN_MESSAGE = 'PIN_UNPIN_MESSAGE',
  UPDATE_READ_STATUS = 'UPDATE_READ_STATUS',
  GET_ALL_UNREAD_MESSAGES = 'GET_ALL_UNREAD_MESSAGES',
  ADD_REACTION_TO_MESSAGE = 'ADD_REACTION_TO_MESSAGE',
  REMOVE_REACTION_FROM_MESSAGE = 'REMOVE_REACTION_FROM_MESSAGE',
  CREATE_CHAT = 'CREATE_CHAT',
  CHAT_CREATED = 'CHAT_CREATED',
  UPDATE_CHAT = 'UPDATE_CHAT',
  ADD_USERS_TO_CHAT = 'ADD_USERS_TO_CHAT',
  REMOVE_USER_FROM_CHAT = 'REMOVE_USER_FROM_CHAT',
  IS_TYPING = 'IS_TYPING',
  IS_RECORDING = 'IS_RECORDING',
  INITIATE_CALL = 'INITIATE_CALL',
  ANSWER_CALL = 'ANSWER_CALL',
  DECLINE_CALL = 'DECLINE_CALL',
  END_CALL = 'END_CALL',
  NEW_USER = 'NEW_USER',
  GET_USER_DATA = 'GET_USER_DATA',
  MISSED_CALL = 'MISSED_CALL',
  CALL_RINGING = 'CALL_RINGING',
  UPDATE_COLOR_PREFERENCE = 'UPDATE_COLOR_PREFERENCE',
  GET_TOTAL_UNREAD_COUNT = 'GET_TOTAL_UNREAD_COUNT',
  JOIN_CIRCLE = 'JOIN_CIRCLE',
  NEW_ACTIVITY = 'NEW_ACTIVITY',
  JOINED_CALL = 'JOINED_CALL',
  LEAVE_CHAT = 'LEAVE_CHAT',
  ONLINE_USERS = 'ONLINE_USERS',
  ONLINE_STATUS = 'ONLINE_STATUS',
  CALL_CANCELED = 'CALL_CANCELED',
  DECLINED = 'DECLINED',
  CHANGE_GROUP_TO_CIRCLE = 'CHANGE_GROUP_TO_CIRCLE',
  ALL_CHATS = 'ALL_CHATS',
  TOGGLE_STATUS = 'TOGGLE_STATUS',
  MARK_ALL_AS_READ = 'MARK_ALL_AS_READ',
  INVITE_USER_TO_CALL = 'INVITE_USER_TO_CALL',
  PIN_CHAT = 'PIN_CHAT',
}
export enum CHAT_TYPE {
  CIRCLE = 'CIRCLE',
  DM = 'DM',
}
export enum MESSAGE_TYPE {
  CALL = 'call',
  TEXT = 'text',
  FILE = 'file',
  TEXT_WITH_FILE = 'text_with_file',
}

export interface ChatNoticeMessage {
  chatId: string;
  chatName: string;
  createdAt: string;
  id: string;
  jobProUserId: string;
  senderJobProUserId: string;
  type: string;
  updatedAt: string;
  activityType?: ActivityTypes;
}

export interface ChatReaction {
  userId: string;
  jobProUserId: string;
  reaction: string;
}

export enum UserConnectionStatus {
  ONLINE = 'ONLINE',
  OFFLINE = 'OFFLINE',
}

export interface UserConnection {
  jobProUserId: string;
  userId: string;
  status: UserConnectionStatus;
}

export enum ChatConnectionStatus {
  DISCONNECTED,
  CONNECTED,
  RECONNECTING,
}

export enum UploadModes {
  File,
  Link,
}

export enum UploaderViews {
  Main,
  Upload,
}

export enum FileDocumentUploadStatus {
  Uploading,
  Completed,
  Failed,
  Cancelled,
}

export interface FileDocument {
  filename: string;
  progress?: number;
  size: number;
  file?: File;
  id: string;
  type: WikiFileType;
  wikiFile?: WikiFile;
  uploadStatus?: FileDocumentUploadStatus;
}

export interface PaginatedMessageResponse {
  loadedMessages: ChatMessage[];
  messageCount: number;
}

export enum USER_STATUSES {
  ACTIVE = 'Active',
  AWAY = 'Away',
  OUT_OF_OFFICE = 'OutOfOffice',
  OFFLINE = 'Offline',
  UNKNOWN = 'Unnknown',
}

export const USER_STATUS_MAP = {
  [USER_STATUSES.ACTIVE]: {
    name: USER_STATUSES.ACTIVE,
    displayName: 'Active',
    color: '#39D98A',
  },
  [USER_STATUSES.AWAY]: {
    name: USER_STATUSES.AWAY,
    displayName: 'Away',
    color: '#3742fa', //'#07c0ea',
  },
  [USER_STATUSES.OUT_OF_OFFICE]: {
    name: USER_STATUSES.OUT_OF_OFFICE,
    displayName: 'Out Of Office',
    color: '#ed8936',
  },
  [USER_STATUSES.OFFLINE]: {
    name: USER_STATUSES.OFFLINE,
    displayName: 'Offline',
    color: '#e6e6e6',
  },
  [USER_STATUSES.UNKNOWN]: {
    name: USER_STATUSES.UNKNOWN,
    displayName: 'Unknown',
    color: 'transparent',
  },
};

export const USER_STATUS_LIST = [
  USER_STATUS_MAP[USER_STATUSES.ACTIVE],
  USER_STATUS_MAP[USER_STATUSES.AWAY],
  USER_STATUS_MAP[USER_STATUSES.OUT_OF_OFFICE],
  USER_STATUS_MAP[USER_STATUSES.OFFLINE],
];

export interface DraftChatMessage {
  chatId: string | any;
  text?: string;
  files?: FileDto[];
  createdAt?: Date;
  updatedAt?: Date;
  id?: string;
}

export enum ChatMessageDeliveryStatus {
  Pending,
  Delivered,
  Failed,
}

export interface ChatMessagePayload {
  chatId: string;
  text: string;
  files: FileDto[];
  mentions: string[];
  parentId?: string;
  isFirstChatMessage?: boolean;
}

export interface UnsentChatMessage {
  id: string;
  messages: ChatMessage[];
}

export interface CallParticipant {
  id: string;
  name: string;
  color: string;
  isRejoining: boolean;
  roles: any[];
  hand: {
    raised: boolean;
  };
  joined: number;
}

export enum ChatMessageFilter {
  None = -1,
  All,
  UnRead,
}

export enum ChatTabItems {
  Members = 'Members',
  About = 'About',
  Settings = 'Settings',
}

export interface InitiateDMCall {
  jobProUserID: string;
  callFormat: CHAT_CALL_FORMAT;
}

export enum ChatSearchModes {
  Chat,
  People,
}

export interface ChatSearchResult {
  mode: ChatSearchModes;
  [ChatSearchModes.Chat]?: Chat;
  [ChatSearchModes.People]?: TeamMemberModel;
}

export interface MarkAllAsReadResponse {
  success: boolean;
  updatedMessages: number;
  chatId: string;
}

export interface ChatMessageGroup {
  date: string;
  messages: ChatMessage[];
}

export enum ChatViews {
  Main = 'main',
  Gallery = 'gallery',
}

export interface PinChatRequest {
  chatId: string;
  isPinned: boolean;
}

export interface PinChatResponse {
  message: string;
  chat: Chat;
  isPinned: boolean;
  pinnedBy: string;
}
