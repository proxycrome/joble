import {
  EnvironmentInjector,
  inject,
  Injectable,
  runInInjectionContext,
} from '@angular/core';
import {
  CHAT_CALL_FORMAT,
  CHAT_CALL_STATUS,
  CHAT_CALL_TYPE,
  CHAT_EVENT,
  CHAT_EVENTS,
  CHAT_TYPE,
  Chat,
  ChatCall,
  ChatConnectionStatus,
  ChatMessage,
  ChatMessageDeliveryStatus,
  ChatMessageDto,
  ChatMessagePayload,
  ChatPayload,
  ChatUser,
  Dialog,
  FileDto,
  MarkAllAsReadResponse,
  PaginatedMessageResponse,
  Reaction,
  TypingUser,
  UserConnection,
} from '../model/interfaces';
import {
  TeamMemberProfile,
  ChatTeamMembers,
} from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { TeamMembersDTO } from 'src/app/suite/features/shared/dto/team-members.dto';
import { BehaviorSubject, Observable, combineLatest, map, take } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { BaseUrlService } from 'src/app/suite/features/shared/services/base-url.service';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { HttpClient } from '@angular/common/http';
import { UserService } from './user.service';
import { Store } from '@ngrx/store';
import * as ChatActions from '../../../../../../store-core/store/chat/chat.actions';
import {
  decreaseUnReadCount,
  decrementTotalUnReadCount,
  updateChatById,
  updateTotalUnReadCount,
} from '../../../../../../store-core/store/chat/chat.actions';
import { environment } from 'src/environments/environments';
import { MatDialog } from '@angular/material/dialog';
import * as AuthActions from '@store/auth.store';
import * as FileSaver from 'file-saver';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { ChatSocket } from 'src/app/suite/features/shared/sockets/chat.socket';
import { ChatUserProfileComponent } from '../components/chat-user-profile/chat-user-profile.component';
import { selectChatById } from '../../../../../../store-core/store/chat/chat.selector';
import { DataManager } from 'src/app/utils/data-manager';
import * as ChatActivityActions from '@store/chat-activity.store';
import { ChatActivityModel } from 'src/app/suite/features/shared/models/chat/chat-activity';
import { AuthService } from 'src/app/suite/features/shared/services/auth.service';
import * as TeamMemberStore from '@store/team-member.store';
import {
  setChatUser,
  updateChatUser,
} from '@store/chat-user.store/chat-user.actions';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';
import { v4 as uuid } from 'uuid';
import { removeMessageFromDraft } from '@store/draft-message.store';
import * as UnsentMessageStore from '@store/unsent-message.store';
import * as moment from 'moment';
import { ChatFormatService } from 'src/app/suite/features/shared/services/chat-format.service';
import * as ChatMessageActions from '@store/chat-message/chat-message.actions';
import { IncomingCallDialogComponent } from 'src/app/suite/features/shared/components/call/incoming/incoming-call-dialog/incoming-call-dialog.component';
import {
  selectMessageById,
  selectMessagesByChatId,
} from '@store/chat-message/chat-message.selector';
import { CHAT_BASE_URL } from 'src/app/suite/features/shared/constants/chat';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { Router } from '@angular/router';
import { Update } from '@ngrx/entity';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';

@Injectable({
  providedIn: 'root',
})
export class ChatSocketService {
  showJoinSubject: BehaviorSubject<boolean> = new BehaviorSubject(true);
  // refreshToken$: Observable<string | undefined>;
  user!: ChatUser;
  userSubject$: BehaviorSubject<ChatUser | null> =
    new BehaviorSubject<ChatUser | null>(null);
  namespace = 'v2';
  activeChat: BehaviorSubject<Chat | null> = new BehaviorSubject<Chat | null>(
    null
  );
  pageSize = 8;
  showReceiverCallModal: BehaviorSubject<any> = new BehaviorSubject(false);
  callData$ = new BehaviorSubject<ChatCall | null>(null);
  callData: ChatCall | null = null;
  teamMembers = new Map<string, TeamMemberProfile>();
  teamMembers$ = new BehaviorSubject<Map<string, TeamMemberProfile> | null>(
    null
  );
  totalUnReadCount$ = new BehaviorSubject<number>(0);
  userCom!: UserModel;
  userDataInterval!: any;
  chatTypingState: Map<string, boolean> = new Map();
  // token = '';
  // refToken = '';
  activeChatIdKey = 'activeChatId';
  // authTokenKey = 'token';
  dataManager = new DataManager();
  hasOnGoingCall = false;
  connectionStatus$ = new BehaviorSubject(ChatConnectionStatus.DISCONNECTED);
  activeChatId$ = new BehaviorSubject(
    localStorage.getItem(this.activeChatIdKey) ?? ''
  );
  chatTeamMembersChange = new BehaviorSubject<string | null>(null);
  private socket: ChatSocket | null = null;
  subdomain = '';
  private init$ = new BehaviorSubject<boolean>(false);
  public init = this.init$.asObservable();

  constructor(
    private dialog: MatDialog,
    private store: Store,
    private http: HttpClient,
    private toastr: ToastrService,
    private userService: UserService,
    private baseUrlService: BaseUrlService,
    private notifier: NotifierService,
    private injector: EnvironmentInjector,
    private chatFormatService: ChatFormatService,
    private auth: AuthService,
    private ui: UiStateService,
    private router: Router
  ) {
    this.store.select(selectChatUser).subscribe((user) => {
      if (user) {
        this.user = user;
        this.userSubject$.next(user);
      }
    });

    this.store
      .select(TeamMemberStore.selectAllTeamMembers)
      .subscribe((members) => {
        if (members.length > 0) {
          this.mapMembers(members);
        }
      });

    this.store
      .select(AuthActions.selectCurrentUser)
      .subscribe((currentUser) => {
        if (currentUser) {
          this.userCom = currentUser!;
          this.store.dispatch(TeamMemberStore.fetchTeamMembers({}));
          this.subdomain = this.auth.subdomain.value;
          this.setup();
        } else {
          this.disconnect();
        }
      });

    this.userService.getTenantId();
    // this.userDataInterval = setInterval(() => {
    //   if (!this.user) {
    //     this.requestUserData();
    //   }
    // }, 1000);
    // this.requestChats();

    this.showReceiverCallModal.subscribe((callState: boolean) => {
      this.hasOnGoingCall = callState;
    });

    this.callData$.subscribe((data) => {
      this.callData = data;
    });

    this.activeChatId$.subscribe((activeChatId) => {
      this.activeChatId = activeChatId;
    });
  }

  setup() {
    if (this.socket) {
      this.socket.connect();
      this.refresh();
      return;
    }

    runInInjectionContext(this.injector, () => {
      this.socket = inject(ChatSocket);
      this.socket.on('connection', () => this.onConnect());
      this.socket.on('connect', () => this.onConnect());
      this.socket.on('disconnect', () => {
        this.connectionStatus$.next(ChatConnectionStatus.RECONNECTING);
      });

      this.fromEvent().subscribe((payload) => {
        switch (payload.event) {
          case CHAT_EVENTS.GET_CHATS_WITH_UNREAD_COUNT:
            this.getChatWithUnReadCount(payload.data);
            break;
          case CHAT_EVENTS.NEW_MESSAGE:
            this.addNewMessage(payload.data);
            break;
          case CHAT_EVENTS.ADD_USERS_TO_CHAT:
            this.addUsersToChat(payload.data);
            break;
          case CHAT_EVENTS.JOIN_CIRCLE:
            this.joinChat(payload.data);
            break;
          case CHAT_EVENTS.IS_TYPING:
            this.isTyping(payload.data);
            break;
          case CHAT_EVENTS.INITIATE_CALL:
            this.newCall(payload.data);
            break;
          case CHAT_EVENTS.UPDATE_MESSAGE:
            this.updateMessage(payload.data);
            break;
          case CHAT_EVENTS.ADD_REACTION_TO_MESSAGE:
            this.updateMessage(payload.data);
            break;
          case CHAT_EVENTS.REMOVE_REACTION_FROM_MESSAGE:
            this.updateMessage(payload.data);
            break;
          case CHAT_EVENTS.REMOVE_USER_FROM_CHAT:
          case CHAT_EVENTS.LEAVE_CHAT:
            this.removeUserFromChat(payload.data);
            break;
          case CHAT_EVENTS.UPDATE_CHAT:
            this.updateChat(payload.data);
            break;
          case CHAT_EVENTS.CHAT_CREATED:
            this.chatCreated(payload.data);
            break;
          case CHAT_EVENTS.UPDATE_READ_STATUS:
            this.updateMessage(payload.data);
            break;
          case CHAT_EVENTS.GET_USER_DATA:
            this.getUserData(payload.data);
            break;

          case CHAT_EVENTS.PIN_UNPIN_MESSAGE:
            if (!payload.error) {
              payload.data.isPinned == true
                ? this.toastr.info('message pinned successfully')
                : this.toastr.info('message unpinned successfully');
            }
            this.updateMessage(payload.data);
            break;
            ``;
          case CHAT_EVENTS.DELETE_MESSAGE:
            if (!payload.error && payload.data.sender === this.user.id) {
              this.toastr.info('message deleted successfully');
            }
            this.updateMessage(payload.data.message);
            break;
          case CHAT_EVENTS.GET_TOTAL_UNREAD_COUNT:
            this.getTotalUnReadCount(payload.data);
            break;
          case CHAT_EVENTS.NEW_ACTIVITY:
            this.saveActivity(payload.data);
            break;
          // case CHAT_EVENTS.ONLINE_USERS:
          //   this.saveUsersConnection(payload.data);
          //   break;
          // case CHAT_EVENTS.ONLINE_STATUS:
          //   this.saveUserConnection(payload.data);
          //   break;
          case CHAT_EVENTS.CALL_RINGING:
            this.updateActiveCall(payload.data);
            break;
          case CHAT_EVENTS.CHANGE_GROUP_TO_CIRCLE:
            this.updateChat(payload.data);
            break;
          case CHAT_EVENTS.CALL_CANCELED:
            this.updateActiveCall(payload.data);
            break;
          case CHAT_EVENTS.GET_CHAT_PAGINATED_MESSAGES:
            this.getChatPaginatedMessages(payload.data);
            break;
          case CHAT_EVENTS.ALL_CHATS:
            this.addChats(payload.data);
            break;
          case CHAT_EVENTS.TOGGLE_STATUS:
            this.toggleStatus(payload.data);
            break;
          case CHAT_EVENTS.CREATE_CHAT:
            this.chatCreated(payload.data);
            break;
          case CHAT_EVENTS.INVITE_USER_TO_CALL:
            this.newCall(payload.data, true);
            break;
          case CHAT_EVENTS.PIN_CHAT:
            this.updateChatById(payload.data?.chat?.id, {
              isPinned: payload.data.isPinned,
            });
            break;
          default:
            break;
        }
      });

      this.refresh();
    });
  }

  onConnect() {
    this.connectionStatus$.next(ChatConnectionStatus.CONNECTED);
  }

  onInit() {
    return this.init$.asObservable();
  }

  disconnect() {
    if (!this.socket) return;
    this.socket.disconnect(true);
  }

  mapMembers(members: any[]) {
    for (const member of members) {
      const id = member.Id.trim();
      const FirstName = (member.FirstName ?? '').trim();
      const LastName = (member.LastName ?? '').trim();
      const username = `${FirstName} ${LastName}`;
      this.teamMembers.set(id, {
        id,
        username,
        profilePictureUrl: member.ProfilePictureUrl,
        email: member.Email,
        bio: member.Bio,
        phone: member.PhoneNumber,
        role: member.RoleName,
        status: member.Status,
      });
    }
    this.teamMembers$.next(this.teamMembers);
  }

  getTotalUnReadCount(count: number) {
    this.totalUnReadCount$.next(count);
    this.store.dispatch(updateTotalUnReadCount({ newTotalUnReadCount: count }));
  }

  requestChats() {
    clearInterval(this.userDataInterval);

    const payload: ChatPayload = {
      event: CHAT_EVENTS.GET_CHATS_WITH_UNREAD_COUNT,
      data: {},
    };
    if (this.user && this.user.id && this.user.jobProUserId) {
      this.emitEvent(payload);
    }
  }

  removeUserFromChat(chat: Chat) {
    const found = chat.jobProUserIds.find((id) => this.user.jobProUserId == id);

    if (!found && chat.isPrivate) {
      this.toastr.info(
        'You have been removed from the ' + chat.name + ' Circle'
      );
      this.store.dispatch(ChatActions.deleteChat({ chatId: chat.id! }));
    } else {
      this.store.dispatch(ChatActions.AddOrUpdateChat({ chat: chat }));
    }
  }

  leaveChat({ jobProUserId, chatId }: any) {
    this.store.select(selectChatById(chatId)).subscribe((chat) => {
      if (chat) {
        const clone = this.dataManager.clone(chat);
        const index = clone.jobProUserIds?.findIndex((d) => d === jobProUserId);
        if (index && index !== -1) {
          clone.users?.splice(index, 1);
          this.store.dispatch(ChatActions.AddOrUpdateChat({ chat: clone }));
        }
      }
    });
  }

  updateChat(chat: Chat) {
    if (!chat || !chat.id) return;
    this.store.dispatch(ChatActions.AddOrUpdateChat({ chat }));
  }

  updateMessage(message: ChatMessage) {
    if (!message || !message.id) return;
    this.store.dispatch(ChatMessageActions.updateMessage({ message }));
  }

  isTyping(data: any) {
    const typingUser: TypingUser = {
      isTyping: data.isTyping,
      username: this.teamMembers.get(data.jobProUserId)?.username!,
      chatId: data.chatId,
      userId: data.userId,
    };
    const isTyping = this.chatTypingState.get(typingUser.chatId);

    if (typingUser.userId != this.user.id) {
      if (isTyping != typingUser.isTyping) {
        this.store.dispatch(ChatActions.updateTypingUser({ typingUser }));
        this.chatTypingState.set(typingUser.chatId, typingUser.isTyping);
      }
    }
  }

  newCall(callData: ChatCall, isInvite = false) {
    if (this.callData$.value) return;

    if (!isInvite) {
      callData.status = CHAT_CALL_STATUS.RINGING;
    }
    const payload: ChatPayload = {
      event: CHAT_EVENTS.CALL_RINGING,
      data: callData,
    };
    this.emitEvent(payload);

    if (this.userCom.Id !== callData.callerJobProUserId) {
      this.callData$.next(callData);
      this.dialog.open(IncomingCallDialogComponent, {
        data: {
          callData,
        },
        disableClose: true,
        panelClass: 'incoming-call-dialog',
        hasBackdrop: false,
      });
    }
  }

  joinChat(chat: Chat) {
    this.store.dispatch(ChatActions.AddOrUpdateChat({ chat }));
  }

  addUsersToChat(chat: Chat) {
    this.store.dispatch(ChatActions.AddOrUpdateChat({ chat: chat }));
  }

  requestUserData() {
    const payload: ChatPayload = {
      event: CHAT_EVENTS.GET_USER_DATA,
      data: {},
    };

    this.emitEvent(payload);
  }

  getUserData(user: ChatUser) {
    this.user = user;

    if (user) {
      this.requestChats();
      this.store.dispatch(setChatUser({ user: this.dataManager.clone(user) }));
    }
  }

  notifyNewMessage(message: ChatMessage, playSound = true) {
    combineLatest([
      this.store.select(selectChatById(message.chatId)),
      this.store.select(
        TeamMemberStore.selectTeamMemberById(message.senderJobProUserId!)
      ),
    ])
      .pipe(take(1))
      .subscribe(([chat, sender]) => {
        try {
          const name = this.getChatName(chat);

          const notification = new Notification(name ?? environment.appName, {
            body: this.chatFormatService.getMessagePlainText(message),
            icon: sender?.ProfilePictureUrl,
          });
          notification.onclick = async () => {
            // @ts-ignore
            await window.electronAPI.focus();
            setTimeout(async () => {
              this.router.navigateByUrl(CHAT_BASE_URL).then(() => {
                this.router.navigateByUrl(`${CHAT_BASE_URL}/${chat?.id}`);
              });
            }, 100);
          };
        } catch (error) {}
      });

    if (playSound) this.playNotifySound();
    this.totalUnReadCount$.next(this.totalUnReadCount$.value + 1);
    this.store.dispatch(ChatActions.incrementTotalUnReadCount());
    this.store.dispatch(
      ChatActions.increaseUnReadCount({ chatId: message.chatId })
    );
  }

  addNewMessage(message: ChatMessage) {
    const call = this.callData$.value;
    if (call && call.callId === message.callId) {
      call.messageId = message.id;
      this.callData$.next(call);
    }

    this.store.dispatch(
      ChatMessageActions.updateUnsentMessage({
        message,
      })
    );

    setTimeout(() => {
      this.store.dispatch(
        ChatMessageActions.addOrUpdateMessage({
          message,
        })
      );
      this.store.dispatch(
        ChatActions.updateChat({
          update: {
            changes: {
              lastMessage: message,
              lastMessageTimestamp: new Date(message.createdAt!).getTime(),
            },
            id: message.chatId,
          },
        })
      );

      const url = window.location.href;
      const isChatOpen =
        url.includes(CHAT_BASE_URL) || this.ui.isSideChatOpen$.value;
      if ((isChatOpen && this.activeChatId !== message.chatId) || !isChatOpen) {
        this.store
          .select(selectChatById(message.chatId))
          .pipe(take(1))
          .subscribe((chat) => {
            const users = chat?.users ?? [];
            const isMember = users.find(
              (d) => d.jobProUserId === this.user.jobProUserId
            );
            const isSender =
              message.senderJobProUserId === this.user.jobProUserId;
            if (isMember) {
              this.notifyNewMessage(message, !isSender);
            }
          });
      }

      const activeCall = this.callData$.value;
      if (
        activeCall &&
        activeCall.callId === message.callId &&
        activeCall.meetingId === message.chatId
      ) {
        this.callData$.next({ ...activeCall, messageId: message.id });
      }
    }, 0);
  }

  chatCreated(data: Chat) {
    if (data.id) {
      this.store.dispatch(ChatActions.removeChat({ chatId: data.id! }));
      this.store.dispatch(ChatActions.createChat({ chat: data }));
    }
  }

  addMessages(messages?: ChatMessage[]) {
    messages = messages ?? [];
    this.store.dispatch(ChatMessageActions.addMessages({ messages }));
  }

  getChatWithUnReadCount(chats: Chat[]) {
    this.store.dispatch(ChatActions.loadChatsSuccess({ chats }));
  }

  getTeamMembers(): Observable<ChatTeamMembers[]> {
    let res = this.http.get<TeamMembersDTO>(
      this.baseUrlService.BASE_URL + '/Identity/GetTeamMembers'
    );

    return res.pipe(
      map((e) => {
        let mappedResponse: ChatTeamMembers[] = e.Data.map((t) => {
          return {
            Id: t.Id,
            FirstName: t.FirstName,
            LastName: t.LastName,
            Email: t.Email,
            Username: t.Username,
            IpAddress: t.IpAddress,
            IsIpLock: t.IsIpLock,
            RoleName: t.RoleName,
            RegionName: t.RegionName,
            Address: t.Address,
            Bio: t.Bio,
            PhoneNumber: t.PhoneNumber,
            ProfilePictureUrl: t.ProfilePictureUrl,
            Country: t.Country,
            State: t.State,
            ZipCode: t.ZipCode,
            TimeZone: t.TimeZone,
            IsVerified: t.IsVerified,
          };
        });
        // return mappedResponse;
        return mappedResponse.filter((e) => e.Id !== this.user?.jobProUserId);
      })
    );
  }
  emitEvent(payload: ChatPayload) {
    this.socket!.emit(CHAT_EVENT, payload);
  }

  fromEvent() {
    return this.socket!.fromEvent<ChatPayload>(CHAT_EVENT);
  }

  toggleReceiverModal(toggleCall: boolean, callData: ChatCall | null) {
    this.showReceiverCallModal.next(toggleCall);
    this.callData$.next(callData);
  }

  totalPages: any;

  reactToMessage({ message, emoji }: { message: ChatMessage; emoji: any }) {
    const payload: ChatPayload = {
      event: CHAT_EVENTS.ADD_REACTION_TO_MESSAGE,
      data: {
        messageId: message.id,
        reaction: emoji,
        chatId: message.chatId,
        userId: this.user.id,
      },
    };

    const reactions = [...(message.reactions ?? [])];
    const index = reactions.findIndex(
      (d) => d.reaction === emoji && d.jobProUserId === this.user.jobProUserId
    );
    if (index !== -1) {
      reactions.splice(index, 1);
    } else {
      reactions.push({
        jobProUserId: this.user.jobProUserId,
        reaction: emoji,
        userId: `${this.user.id}`,
      });
    }
    this.updateMessage({ ...message, reactions });
    this.emitEvent(payload);
  }
  downloadFile(file: any) {
    FileSaver.saveAs(file.url, file.originalname);
  }

  playNotifySound() {
    let sound = new Howl({
      src: ['assets/sounds/Notification_4.wav'],
      volume: 0.5,
    });
    sound.play();
  }

  set activeChatId(chatId: string) {
    localStorage.setItem(this.activeChatIdKey, chatId);
  }

  get activeChatId() {
    return localStorage.getItem(this.activeChatIdKey) ?? '';
  }

  getTeamMembersInChat(chatId?: string, users?: ChatUser[], force = false) {
    // chatId = chatId || '';
    users = users || [];
    // const data = this.chatTeamMembers.get(chatId);
    // if (data && data.size === users.length && !force) return data;
    const record = {
      size: users.length,
      members: users
        .filter((d) => d.id !== this.user?.id)
        .map((d) => {
          const user = this.teamMembers.get(d.jobProUserId);
          if (user) {
            return { ...user, status: user.status ?? d.status };
          }
          return null;
        })
        .filter((d) => !!d) as TeamMemberProfile[],
    };
    // this.chatTeamMembers.set(chatId, record);
    return record;
  }

  // updateTeamMembersInChat(chatId: string, members: ChatTeamMember[]) {
  //   // this.chatTeamMembers.delete(chatId);
  //   const record = this.chatTeamMembers.get(chatId);
  //   if (record) {
  //     record.members = members;
  //     record.size = members.length;
  //   }
  //   // this.chatTeamMembers.set(chatId, { members, size: members.length });
  // }

  viewProfile(user?: ChatUser | TeamMemberProfile, chatId?: string) {
    this.dialog.open(ChatUserProfileComponent, {
      data: { user, chatId },
      panelClass: ['chat-user-profile-dialog'],
      position: { right: '0px', top: '0px' },
    });
  }

  saveActivity(activity: ChatActivityModel) {
    this.store.dispatch(ChatActivityActions.addChatActivity({ activity }));
    this.store.dispatch(ChatActivityActions.increaseUnReadCount({ count: 1 }));
  }

  get userProfile() {
    return this.teamMembers.get(this.user.jobProUserId);
  }

  startVideoCall(
    chatId: string,
    type: CHAT_CALL_TYPE,
    participants: string[],
    title?: string
  ) {
    if (this.hasOnGoingCall) return;

    title = title ?? 'Private';
    const name = this.userProfile?.username ?? 'Private Call';
    const callData: ChatCall = {
      callerSocket: this.socket!.ioSocket.id,
      callerId: this.user?.id!,
      callerJobProUserId: this.user.jobProUserId,
      callId: Math.random().toString(32).replace('.', ''),
      callerName: name,
      format: CHAT_CALL_FORMAT.VIDEO,
      type,
      meetingId: chatId,
      title,
      name,
      profilePictureUrl: this.userProfile?.profilePictureUrl!,
      status: CHAT_CALL_STATUS.INITIATE_CALL,
      participants,
    };

    const payload: ChatPayload = {
      event: CHAT_EVENTS.INITIATE_CALL,
      data: callData,
    };

    this.emitEvent(payload);
    this.toggleReceiverModal(true, callData);
  }

  get socketID() {
    return this.socket ? this.socket.ioSocket.id : '';
  }

  startAudioCall(
    chatId: string,
    type: CHAT_CALL_TYPE,
    participants: string[],
    title?: string
  ) {
    if (this.hasOnGoingCall) return;
    title = title ?? 'Private';
    const name = this.userProfile?.username ?? 'Private Call';
    const data: ChatCall = {
      callerSocket: this.socketID,
      callerId: this.user?.id!,
      callId: Math.random().toString(32).replace('.', ''),
      callerJobProUserId: this.user.jobProUserId,
      callerName: name,
      format: CHAT_CALL_FORMAT.AUDIO,
      type,
      meetingId: chatId,
      title,
      name: name,
      profilePictureUrl: this.userProfile?.profilePictureUrl!,
      status: CHAT_CALL_STATUS.INITIATE_CALL,
      participants,
    };
    const payload: ChatPayload = {
      event: CHAT_EVENTS.INITIATE_CALL,
      data,
    };
    this.emitEvent(payload);
    this.toggleReceiverModal(true, data);
    this.hasOnGoingCall = true;
  }

  updateActiveCall(data: ChatCall) {
    const exist = this.callData$.value ?? data;
    this.callData$.next({ ...exist, ...data });
    if (data.messageId) {
      this.store
        .select(selectMessageById(data.messageId))
        .pipe(take(1))
        .subscribe((message) => {
          if (message) {
            this.updateMessage({ ...message, callStatus: data.status });
          }
        });
    }
  }

  markMessageAsRead(message: ChatMessage) {
    if (message.deliveryStatus !== undefined) {
      switch (message.deliveryStatus) {
        case ChatMessageDeliveryStatus.Failed:
        case ChatMessageDeliveryStatus.Pending:
          return;
      }
    }

    const readBy = message?.readBy ?? [];
    const hasRead = readBy.find((id: string) => id === this.user?.id);
    if (!hasRead) {
      const userId = this.user.id ?? '';
      const messageCopy = this.dataManager.clone(message);
      const readByCopy = messageCopy.readBy ?? [];
      readByCopy.push(userId);

      if (message.id) {
        this.updateMessage({ ...message, readBy: readByCopy });
        const data = {
          userId,
          messageId: messageCopy.id,
          chatId: messageCopy.chatId,
        };
        const payload: ChatPayload = {
          event: CHAT_EVENTS.UPDATE_READ_STATUS,
          data,
        };
        this.emitEvent(payload);
        this.store.dispatch(decrementTotalUnReadCount());
        this.store.dispatch(decreaseUnReadCount({ chatId: message.chatId }));
      }
    }
  }

  getChatPaginatedMessages(response: PaginatedMessageResponse) {
    const messages = response ? response.loadedMessages ?? [] : [];
    const messageCount = response ? response.messageCount ?? 0 : 0;
    if (messages.length) {
      const chatId = messages[0].chatId;
      this.store.dispatch(
        ChatActions.updateChat({
          update: { changes: { messageCount }, id: chatId },
        })
      );
      this.addMessages(messages);
    }
  }

  addChats(chats: Chat[]) {
    this.store.dispatch(ChatActions.addChats({ chats }));
  }

  pinMessage(messageId: string, chatId: string) {
    const payload: ChatPayload = {
      event: CHAT_EVENTS.PIN_UNPIN_MESSAGE,
      data: {
        messageId: messageId,
        isPinned: true,
        userId: this.user.id,
        chatId: chatId,
      },
    };
    this.emitEvent(payload);
  }

  unpinMessage(messageId: string, chatId: string) {
    const payload: ChatPayload = {
      event: CHAT_EVENTS.PIN_UNPIN_MESSAGE,
      data: {
        messageId,
        isPinned: false,
        userId: this.user.id,
        chatId,
      },
    };
    this.emitEvent(payload);
  }

  groupReactions(reactions?: Reaction[]): { count: number; reaction: any }[] {
    const reactionMap = new Map<string, number>();
    reactions = reactions ?? [];

    reactions.forEach((reaction: Reaction) => {
      const reactionValue = reaction.reaction;

      if (reactionMap.has(reactionValue)) {
        reactionMap.set(
          reactionValue,
          (reactionMap.get(reactionValue) ?? 0) + 1
        );
      } else {
        reactionMap.set(reactionValue, 1);
      }
    });

    return Array.from(reactionMap.entries()).map(([reaction, count]) => ({
      reaction,
      count,
    }));
  }

  toggleStatus(user: ChatUser) {
    this.store.dispatch(
      TeamMemberStore.updateTeamMember({
        update: { changes: { Status: user.status }, id: user.jobProUserId },
      })
    );

    const member = this.teamMembers.get(user.jobProUserId);
    if (member) {
      this.teamMembers.set(user.jobProUserId, {
        ...member,
        status: user.status,
      });
      this.teamMembers$.next(this.teamMembers);
    }

    if (this.user && this.user.id === user.id) {
      this.store.dispatch(updateChatUser({ user }));
    }
  }

  // createUser() {
  //   if (this.user) return;

  //   const profile: any = this.userCom;
  //   const user = {
  //     user_id: profile?.Id,
  //     firstName: profile?.user?.FirstName,
  //     lastName: profile?.user?.LastName,
  //     email: profile?.userCompany?.Email,
  //     username: profile?.user?.LastName + ' ' + profile?.user?.FirstName,
  //     companyId: profile?.userCompany?.Id,
  //     subdomain: profile?.userCompany?.tenant?.Subdomain,
  //     tenantId: profile?.userCompany?.TenantId,
  //     profilePictureUrl: profile?.userCompany?.tenant?.LogoUrl,
  //     companyName: profile?.userCompany?.tenant?.CompanyName,
  //   };

  //   const payload: ChatPayload = {
  //     event: CHAT_EVENTS.NEW_USER,
  //     data: user,
  //   };
  //   this.socket!.emit(CHAT_EVENT, payload);
  // }

  sendMessage(data: ChatMessagePayload) {
    const id = uuid();
    let message: ChatMessageDto = {
      text: data.text,
      chatId: data.chatId,
      sender: this.user.id!,
      files: data.files,
      mentions: data.mentions,
      isDeleted: false,
      isFirstChatMessage: data.isFirstChatMessage,
      subdomain: this.subdomain,
      senderJobProUserId: this.user.jobProUserId,
      parentId: data.parentId,
    };

    const payload: ChatPayload = {
      event: CHAT_EVENTS.NEW_MESSAGE,
      data: { ...message, fID: id },
    };

    const date: any = `${moment(new Date()).format(
      'YYYY-MM-DDTHH:mm:ss.SSSS'
    )}`;

    const unsentMessage = {
      id,
      ...message,
      sender: this.user,
      deliveryStatus: ChatMessageDeliveryStatus.Pending,
      createdAt: date,
      updatedAt: date,
    };

    this.store.dispatch(
      ChatMessageActions.addMessage({
        message: unsentMessage,
      })
    );
    this.emitEvent(payload);
    this.store.dispatch(removeMessageFromDraft({ id: data.chatId }));
    return unsentMessage;
  }

  resendMessage(data: ChatMessage) {
    let message: ChatMessageDto = {
      text: data.text,
      chatId: data.chatId,
      sender: data.sender.id!,
      files: data.files,
      mentions: data.mentions,
      isDeleted: data.isDeleted,
      isFirstChatMessage: data.isFirstChatMessage,
      subdomain: this.subdomain,
      senderJobProUserId: data.senderJobProUserId,
      fID: data.id,
      parentId: data.parentId,
    };

    const payload: ChatPayload = {
      event: CHAT_EVENTS.NEW_MESSAGE,
      data: message,
    };
    this.emitEvent(payload);
    this.store.dispatch(removeMessageFromDraft({ id: data.chatId }));
  }

  getChatName(chat?: Chat) {
    const members = this.getTeamMembersInChat(chat?.id, chat?.users).members;
    const names = members
      .map((d) => d.username)
      .join(', ')
      .trim();
    return chat?.chatType === CHAT_TYPE.CIRCLE ? chat.name ?? names : names;
  }

  decreaseChatUnReadCount(chatId: string) {
    this.store.dispatch(decreaseUnReadCount({ chatId }));
    this.totalUnReadCount$.next(this.totalUnReadCount$.value - 1);
  }

  declineCall(callData: ChatCall) {
    callData.status = CHAT_CALL_STATUS.DECLINED;
    const payload: ChatPayload = {
      event: CHAT_EVENTS.DECLINE_CALL,
      data: callData,
    };
    this.emitEvent(payload);
  }

  markAllAsRead(chatId: string, unreadCount = 0) {
    this.store.dispatch(
      ChatActions.updateChat({
        update: { changes: { unReadMessageCount: 0 }, id: chatId },
      })
    );
    this.store.dispatch(
      ChatActions.subtractFromTotalUnReadCount({ value: unreadCount })
    );
    this.store
      .select(selectMessagesByChatId(chatId))
      .pipe(take(1))
      .subscribe((messages) => {
        messages.forEach((message) => {
          const readBy = message.readBy ?? [];
          const hasRead = !!readBy.find((d) => d === this.user?.id);
          if (!hasRead) {
            this.updateMessage({
              ...message,
              readBy: [...readBy, this.user?.id!],
            });
          }
        });
      });
    this.emitEvent({
      event: CHAT_EVENTS.MARK_ALL_AS_READ,
      data: { chatId },
    });
  }

  refresh() {
    // this.createUser();
    this.requestUserData();
    this.requestChats();
    this.init$.next(true);
  }

  updateChatById(id: string, update: Partial<Chat>) {
    this.store.dispatch(updateChatById({ id, update }));
  }
}
