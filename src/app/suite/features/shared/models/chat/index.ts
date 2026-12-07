import { FileDto } from '../../../product-packages/features/chat/model/interfaces';

export enum ChatSidebarModes {
  Profile,
  Details,
  Wiki,
}

export interface ChatSidebar {
  chatId: string;
  jobProUserId?: string;
  chatUserId?: string;
  mode: ChatSidebarModes;
  tab?: any;
}

export enum AttachmentViews {
  Media,
  Link,
  Document,
}

export interface ChatFile {
  chatId: string;
  userId: string;
  file: FileDto;
}

export interface ChatScroll {
  chatId: string;
  top: number;
}
