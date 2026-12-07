import {
  ActivityTypes,
  InviteTypes,
} from '../../../product-packages/features/chat/model/activity';
import {
  Chat,
  ChatMessage,
  ChatNoticeMessage,
  ChatUser,
} from '../../../product-packages/features/chat/model/interfaces';

export interface ChatActivityModel {
  activityType: ActivityTypes;
  inviteType: InviteTypes;
  chat: Chat;
  createdAt: string;
  id: string;
  isRead: boolean;
  message: ChatMessage;
  sender: ChatUser;
  updatedAt: string;
  user: ChatUser;
}

export interface ChatActivityResponse {
  paginatedActivity: ChatActivityModel[];
  page: number;
  pageSize: number;
  unReadCount: number;
}
