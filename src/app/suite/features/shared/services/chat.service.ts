import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environments';
import {
  Chat,
  CHAT_CALL_TYPE,
  CHAT_EVENTS,
  CHAT_TYPE,
  ChatMessage,
  ChatPayload,
  ChatUser,
  CreateChat,
  FileDto,
  InitiateDMCall,
} from '../../product-packages/features/chat/model/interfaces';
import { ActivityTypes } from '../../product-packages/features/chat/model/activity';
import {
  ChatActivityModel,
  ChatActivityResponse,
} from '../models/chat/chat-activity';
import { map, Observable, Subject, take, takeUntil } from 'rxjs';
import { TeamMemberProfile } from '../models/chat/chat-team-members.model';
import { Store } from '@ngrx/store';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';
import { selectDMChatById } from '@store/chat/chat.selector';
import { CallService } from '../components/call/services/call.service';
import { Router } from '@angular/router';
import { CHAT_BASE_URL } from '../constants/chat';
import { NotifierService } from './notifier.service';
import { ChatSocketService } from '../../product-packages/features/chat/services/chat.socket.service';
import { togglePinMessage } from '@store/chat-message';
import * as AuthActions from '@store/auth.store';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { isSelfChat, normalizeChatUsers } from '../helpers/chat.helper';

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  private API_V2 = environment.chatApiV2;
  public saveScrollPoint = new Subject<void>();
  public user$: Observable<ChatUser | undefined>;
  public currentUser?: UserModel | null;

  constructor(
    private callService: CallService,
    private chatSocketService: ChatSocketService,
    private http: HttpClient,
    private notifier: NotifierService,
    private router: Router,
    private store: Store
  ) {
    this.user$ = this.store.select(selectChatUser);
    this.store
      .select(AuthActions.selectCurrentUser)
      .subscribe((currentUser) => {
        this.currentUser = currentUser;
      });
  }

  private get user() {
    let user: ChatUser | undefined;
    this.user$.pipe(take(1)).subscribe((response) => (user = response));
    return user;
  }

  archiveChat(id: string) {
    return this.http.patch<{ message: string }>(
      `${this.API_V2}chat/archive/${id}`,
      {}
    );
  }

  unArchiveChat(id: string) {
    return this.http.patch<{ message: string }>(
      `${this.API_V2}chat/unarchive/${id}`,
      {}
    );
  }

  getActivities(page = 0, pageSize = 20, activityType?: ActivityTypes) {
    const params: any = { page, pageSize };
    if (activityType) params.activityType = activityType;
    return this.http.get<ChatActivityResponse>(`${this.API_V2}activity`, {
      params,
    });
  }

  getChatFiles(id: string) {
    return this.http.get<ChatMessage[]>(
      `${this.API_V2}chat/get-chat-files/${id}`
    );
    // .pipe(
    //   map((response) => {
    //     const files = [];
    //     for (const item of response) files.push(...item.mergedFiles);
    //     return files;
    //   })
    // );
  }

  updateActivity(id: string, activity: ChatActivityModel) {
    return this.http.patch<ChatActivityModel>(
      `${this.API_V2}activity/${id}`,
      activity
    );
  }

  getChatUserFiles(chatId: string, userId: string) {
    return this.http
      .get<FileDto[]>(
        `${this.API_V2}chatmessage/get-chat-files-for-user/${chatId}/${userId}`
      )
      .pipe(
        map((response: any[]) => {
          const files = [];
          console.log(response);
          for (const item of response) files.push(...item.mergedFiles);
          return files;
        })
      );
  }

  switchChat(id: string) {
    return this.http.post<{ message: string }>(
      `${this.API_V2}user/switch-chat/${id}`,
      {}
    );
  }

  getWorkCircle(filter?: string) {
    const shouldAddFilter = filter === 'all-time-top-collaborators';
    const url = shouldAddFilter
      ? `${this.API_V2}work-circle/${filter}`
      : `${this.API_V2}work-circle`;
    return this.http.get<any>(url);
  }

  sortMessages(messages: ChatMessage[], order: 'asc' | 'desc' = 'desc') {
    return [...messages].sort((a: ChatMessage, b: ChatMessage) => {
      const lastMessageA = new Date(a.createdAt || Date.now()).getTime();
      const lastMessageB = new Date(b.createdAt || Date.now()).getTime();

      return order === 'desc'
        ? lastMessageB - lastMessageA
        : lastMessageA - lastMessageB;
    });
  }

  groupChatMessagesByDate(messages: ChatMessage[]) {
    messages = this.sortMessages(messages);
    const groupedMessages: { [date: string]: ChatMessage[] } = {};
    for (const message of messages) {
      const dateKey = new Date(message.createdAt ?? new Date()).toDateString();
      if (!groupedMessages[dateKey]) {
        groupedMessages[dateKey] = [];
      }
      groupedMessages[dateKey].push({ ...message });
    }

    return groupedMessages;
  }

  public isCircle(chat: Chat): boolean {
    return chat.chatType === CHAT_TYPE.CIRCLE;
  }

  public isDM(chat: Chat): boolean {
    if (!chat || !chat.users) return false;

    const chatType = chat.chatType;
    const users = chat.users;
    return users.length == 2 && chatType === CHAT_TYPE.DM;
  }

  public isGroupDM(chat: Chat): boolean {
    if (!chat || !chat.users) return false;

    const chatType = chat.chatType;
    const users = chat.users;
    return users.length > 2 && chatType === CHAT_TYPE.DM;
  }

  public chatName(chat: Chat, teamMembers: TeamMemberProfile[] = []): string {
    if (this.isCircle(chat)) {
      return `${chat.name}`;
    }
    return teamMembers.map((d) => d.username).join(', ');
  }

  startChat(jobProUserId: string, callData?: InitiateDMCall) {
    if (!this.user) return;

    this.store
      .select(selectDMChatById(jobProUserId, this.currentUser?.Id))
      .pipe(take(1))
      .subscribe((chat) => {
        if (chat) {
          if (callData) {
            this.callService.startCall(
              chat.id!,
              CHAT_CALL_TYPE.DM,
              chat.jobProUserIds
            );
          } else {
            this.gotoChat(chat.id!);
          }
        } else {
          this.createChat(jobProUserId, callData);
        }
      });
  }

  createChat(jobProUserId: string, callData?: InitiateDMCall) {
    if (!this.user) return;
    this.notifier.loading.next(true);

    const chat: CreateChat = {
      jobProUserIds: [jobProUserId],
      createdBy: this.user.id!,
      description: 'Private chat',
      chatType: CHAT_TYPE.DM,
      isPrivate: true,
      tenantId: this.user.tenantId.at(0)!,
      emails: [`${this.user?.email}`],
      name: this.user?.username,
    };
    const payload: ChatPayload = {
      event: CHAT_EVENTS.CREATE_CHAT,
      data: chat,
    };
    const unsubscriber = new Subject<void>();

    if (callData) this.callService.initiateCall$.next(callData);
    this.chatSocketService.emitEvent(payload);
    this.chatSocketService
      .fromEvent()
      .pipe(takeUntil(unsubscriber))
      .subscribe((response) => {
        if (response.event === CHAT_EVENTS.CREATE_CHAT) {
          this.notifier.loading.next(false);
          unsubscriber.next();
          unsubscriber.complete();

          if (!callData && response.data) this.gotoChat(response.data.id);
        }
      });
  }

  getPaginatedMessages(
    chatId: string,
    pager: { page: number; pageSize: number }
  ) {
    return this.http.get<{
      loadedMessages: ChatMessage[];
      messageCount: number;
    }>(`${this.API_V2}chatmessage/get-paginated-message/${chatId}`, {
      params: pager,
    });
  }

  getAllUnReadMessages(chatId: string) {
    return this.http.get<ChatMessage[]>(
      `${this.API_V2}chatmessage/get-all-unread-messages/${chatId}`
    );
  }

  getMessage(messageId: string) {
    return this.http.get<ChatMessage>(
      `${this.API_V2}chatmessage/get-message/${messageId}`
    );
  }

  togglePinMessage(messageId: string, chatId: string, isPinned = false) {
    const payload: ChatPayload = {
      event: CHAT_EVENTS.PIN_UNPIN_MESSAGE,
      data: {
        messageId,
        isPinned,
        userId: this.user?.id,
        chatId,
      },
    };
    this.chatSocketService.emitEvent(payload);
    this.store.dispatch(togglePinMessage({ id: messageId, isPinned }));
  }

  getSenderJobProUserId(message: ChatMessage) {
    const jobProUserID =
      typeof message.sender === 'object' && 'jobProUserId' in message.sender
        ? message.sender.jobProUserId
        : message.senderJobProUserId ?? '';
    return jobProUserID;
  }

  gotoChat(chatId: string) {
    this.router
      .navigateByUrl(`${CHAT_BASE_URL}`, { skipLocationChange: true })
      .then(() => {
        this.router.navigate([`${CHAT_BASE_URL}/${chatId}`]);
      });
  }

  normalizeUsers(users: ChatUser[]): ChatUser[] {
    return normalizeChatUsers(users, this.currentUser?.Id);
  }

  excludeCurrentUser(users: ChatUser[]) {
    let excludes: { jobProUserId: string }[] = [];
    if (
      this.currentUser &&
      users.length > 1 &&
      users.find((d) => d.jobProUserId === this.currentUser?.Id)
    ) {
      excludes = [{ jobProUserId: this.currentUser.Id }];
    }
    return excludes;
  }

  isMe(users: ChatUser[]): boolean {
    return isSelfChat(users, this.currentUser?.Id);
  }

  deleteChat(id: string) {
    return this.http.delete<any>(`${this.API_V2}chat/delete/${id}`);
  }
}
