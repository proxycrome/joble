import {
  ChatMessage,
  ChatUser,
} from '../../product-packages/features/chat/model/interfaces';

export const sortMessages = (
  messages: ChatMessage[],
  order: 'asc' | 'desc' = 'desc'
) => {
  return [...messages].sort((a: ChatMessage, b: ChatMessage) => {
    const lastMessageA = new Date(a.createdAt || Date.now()).getTime();
    const lastMessageB = new Date(b.createdAt || Date.now()).getTime();

    return order === 'desc'
      ? lastMessageB - lastMessageA
      : lastMessageA - lastMessageB;
  });
};

export const normalizeChatUsers = (
  users: ChatUser[],
  currentUserJobProId?: string
): ChatUser[] => {
  let normalizeUsers: ChatUser[] = [];
  const user = (users ?? []).find(
    (user) => user.jobProUserId === currentUserJobProId
  );
  normalizeUsers = (users ?? []).filter(
    (user) => user.jobProUserId !== currentUserJobProId
  );
  if (user) normalizeUsers.push(user);
  return normalizeUsers;
};

export const isSelfChat = (
  users: ChatUser[],
  currentUserJobProId?: string
): boolean => {
  return !!(
    currentUserJobProId &&
    users.length === 1 &&
    users.find((d) => d.jobProUserId === currentUserJobProId)
  );
};
