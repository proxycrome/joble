import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { Store } from '@ngrx/store';
import {
  CHAT_CALL_TYPE,
  CHAT_EVENTS,
  CHAT_TYPE,
  Chat,
  ChatMessage,
  ChatPayload,
  ChatUser,
  ChatViews,
  FileDto,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import * as ChatStore from '@store/chat';
import DateTimeHelper from '../../../../helpers/date-time.helper';
import {
  BehaviorSubject,
  Subject,
  combineLatest,
  debounceTime,
  take,
  takeUntil,
} from 'rxjs';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import {
  clearUnreadMessageCount,
  updateSelectedChatId,
} from '@store/chat/chat.actions';
import { DataManager } from 'src/app/utils/data-manager';
import { AuthService } from '../../../../services/auth.service';
import { selectDraftMessageById } from '@store/draft-message.store';
import { ChatFormatService } from '../../../../services/chat-format.service';
import { selectTeamMembersInChat } from '@store/team-member.store';
import { selectUnsentMessagesByChatId } from '@store/unsent-message.store';
import { ChatService } from '../../../../services/chat.service';
import * as ChatMessageStore from '@store/chat-message/chat-message.selector';
import { UiStateService } from '../../../../services/ui-state.service';
import { UserModel } from '../../../../models/user/user.model';
import * as AuthActions from '@store/auth.store';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss'],
})
export class ChatComponent
  implements OnInit, OnChanges, AfterViewInit, OnDestroy
{
  @Input() chat!: Chat;
  @Output() onGoBack = new EventEmitter<void>();
  @Output() onGoToMain = new EventEmitter<void>();
  @ViewChild('scrollPane', { static: false }) scrollPane!: ElementRef;
  setText$ = new BehaviorSubject<string | null>(null);
  groupedMessages: { [date: string]: ChatMessage[] } = {};
  dateGroups: string[] = [];
  page = 0;
  loadMessages$ = new Subject<void>();
  showJoin$ = new Subject<boolean>();
  selectedMessage!: ChatMessage | null;
  canShow = true;
  teamMembersMap = new Map<string, TeamMemberProfile>();
  mentions: any[] = [];
  showEmojiPicker = false;
  onCall = false;
  user!: ChatUser;
  unsubscriber = new Subject<void>();
  chatUnsubscriber = new Subject<void>();
  dataManager = new DataManager();
  draftFiles: FileDto[] = [];
  subdomain = '';
  teamMembers: TeamMemberProfile[] = [];
  userUnsubscriber = new Subject<void>();
  public isEndOfPage = false;
  public isScrollable = false;
  public currentUser?: UserModel | null;
  public itemCount = 0;
  public currentView: ChatViews | null = null;
  public previousView: ChatViews | null = null;
  public addMessage$ = new Subject<ChatMessage>();
  public fixScroll$ = new Subject<void>();
  public fixScrollToBottom$ = new Subject<void>();
  public reload$ = new Subject<void>();
  public messageCount = 0;
  public totalMessageCount = 0;
  public hasMessages = false;
  public isRefreshing = false;

  constructor(
    private chatSocketService: ChatSocketService,
    private chatFormatService: ChatFormatService,
    private store: Store,
    private auth$: AuthService,
    private chatService: ChatService,
    private ui: UiStateService
  ) {}

  ngOnInit(): void {
    this.store
      .select(AuthActions.selectCurrentUser)
      .subscribe((currentUser) => {
        this.currentUser = currentUser;
      });

    this.ui.isSideChatOpen$.next(true);
    this.init();
    this.loadMessages$
      .pipe(takeUntil(this.unsubscriber))
      .pipe(debounceTime(1000))
      .subscribe(() => {
        this.loadMessages();
      });

    this.chatSocketService.teamMembers$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members) => {
        if (members) this.teamMembersMap = members;
      });

    this.chatSocketService.userSubject$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        if (user) this.user = user;
      });

    this.chatSocketService
      .fromEvent()
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((response) => {
        switch (response.event) {
          case CHAT_EVENTS.END_CALL:
          case CHAT_EVENTS.DECLINE_CALL:
            this.onCall = false;
            break;
        }
      });

    this.auth$.subdomain
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((subdomain) => {
        this.subdomain = subdomain;
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    const chat = changes['chat'];

    if (chat && chat.currentValue) {
      this.cleanUp();
      this.chatUnsubscriber = new Subject<void>();
      this.init();
    }
  }

  ngAfterViewInit(): void {}

  ngOnDestroy(): void {
    this.chatSocketService.activeChatId$.next('');
    this.loadMessages$.complete();
    this.unsubscriber.next();
    this.unsubscriber.complete();
    this.userUnsubscriber.next();
    this.userUnsubscriber.complete();
    this.ui.isSideChatOpen$.next(false);
    this.cleanUp();
  }

  get isDM() {
    return (
      this.chat.chatType === CHAT_TYPE.DM && !this.isCircle && !this.isGroup
    );
  }

  get isGroup() {
    const users = this.chat.users ?? [];
    return this.chat.chatType === CHAT_TYPE.DM && users.length > 2;
  }

  get isCircle() {
    return this.chat.chatType === CHAT_TYPE.CIRCLE;
  }

  get isCircleMember() {
    return (
      this.isCircle && this.chat.jobProUserIds.includes(this.user?.jobProUserId)
    );
  }

  get canChat() {
    return this.isCircleMember || this.isDM || this.isGroup;
  }

  get name() {
    const usernames = this.fullName;
    let usernamesShort: string;

    usernamesShort = usernames.substring(0, 10);
    return usernamesShort.length < usernames.length
      ? `${usernamesShort}...`
      : usernames;
  }

  get fullName() {
    let usernames = this.teamMembers.map((d) => d.username).join(', ');

    if (this.isCircle) {
      usernames = this.chat.name ?? usernames;
    }
    return usernames;
  }

  get currentUserProfile() {
    const userId = this.user?.jobProUserId ?? '';
    return this.teamMembersMap.get(userId);
  }

  get currentUsename() {
    return this.currentUserProfile?.username ?? '';
  }

  get currentUserProfilePicture() {
    return this.currentUserProfile?.profilePictureUrl ?? '';
  }

  get memberCount() {
    const users = this.chat.users ?? [];
    return users.length;
  }

  get isMember() {
    return !!(this.chat.users ?? []).find(
      (d) => d.jobProUserId === this.user?.jobProUserId
    );
  }

  init() {
    const chatId = this.chat.id ?? '';
    this.hasMessages = false;
    this.isRefreshing = true;

    setTimeout(() => {
      this.isRefreshing = false;
    }, 10);

    this.store
      .select(ChatStore.selectChatById(chatId!))
      .pipe(takeUntil(this.chatUnsubscriber))
      .subscribe((chat) => {
        if (chat) {
          this.chat = chat;
        }
      });

    this.store
      .select(ChatStore.selectChatById(chatId))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((chat) => {
        const users = this.chatService.normalizeUsers(chat?.users ?? []);

        this.userUnsubscriber.next();
        this.userUnsubscriber.complete();
        this.userUnsubscriber = new Subject<void>();
        this.store
          .select(
            selectTeamMembersInChat(
              users,
              this.chatService.excludeCurrentUser(users)
            )
          )
          .pipe(takeUntil(this.userUnsubscriber))
          .subscribe((members) => {
            this.teamMembers = members;
          });
      });

    this.store
      .select(selectDraftMessageById(this.chat.id ?? ''))
      .pipe(take(1))
      .subscribe((message) => {
        if (message) {
          this.setText$.next(
            this.chatFormatService.formatEditMessageText(message)
          );
          this.draftFiles = message.files ?? [];
          return;
        }
        this.draftFiles = [];
      });

    if (this.isMember) {
      this.store.dispatch(clearUnreadMessageCount({ chatId }));
    }
    this.loadInitialMessages();

    combineLatest([
      this.store.select(ChatStore.selectTotalChatMessageCount(this.chat.id!)),
      this.store.select(ChatMessageStore.selectMessageCount(this.chat.id!)),
    ])
      .pipe(takeUntil(this.unsubscriber))
      .subscribe(([totalCount, messageCount]) => {
        this.totalMessageCount = totalCount;
        this.messageCount = messageCount;
        this.hasMessages = this.totalMessageCount > 0;
        if (messageCount > totalCount) {
          this.store.dispatch(
            ChatStore.updateChat({
              update: { changes: { messageCount }, id: this.chat.id! },
            })
          );
        }
      });

    this.chatSocketService.activeChatId$.next(this.chat.id ?? '');
  }

  cleanUp() {
    this.chatUnsubscriber.next();
    this.chatUnsubscriber.complete();
  }

  goBack() {
    this.onGoBack.emit();
  }

  goToMain() {
    this.onGoToMain.emit();
  }

  timeFromNow(date: string) {
    return DateTimeHelper.timeFromNow(date);
  }

  onScroll(event: Event) {
    const element = this.scrollPane.nativeElement as HTMLElement;
    const height = Math.ceil(
      Math.abs(element.scrollTop) + element.offsetHeight + 100
    );
    const scrollHeight = element.scrollHeight;

    if (height >= scrollHeight) {
      this.loadMessages$.next();
    }
  }

  loadInitialMessages() {
    if (!this.chat) return;
    const messages = this.chat.loadedMessages ?? [];

    if (messages.length > 0) return;
    const chatId = this.chat.id ?? '';
    const payload: ChatPayload = {
      data: {
        page: 0,
        pageSize: 20,
        chatId,
      },
      event: CHAT_EVENTS.GET_CHAT_PAGINATED_MESSAGES,
    };

    // this.notifier.loading.next(true);
    this.chatSocketService.emitEvent(payload);
  }

  loadMessages() {
    const hasMore = this.chat.loadedMessages?.length! < this.chat.messageCount!;
    const chatId = this.chat.id ?? '';
    if (hasMore) {
      const payload: ChatPayload = {
        data: {
          page: ++this.page,
          pageSize: this.chatSocketService.pageSize,
          chatId,
        },
        event: CHAT_EVENTS.GET_CHAT_PAGINATED_MESSAGES,
      };

      this.chatSocketService.emitEvent(payload);
    }
  }

  cancelReply(message: ChatMessage) {
    this.selectedMessage = null;
  }

  setMessage(message: ChatMessage) {
    this.selectedMessage = message;
  }

  setMentions(mentions: any) {
    this.mentions = mentions;
  }

  emitEmojiToggle(emojiToggle: any) {
    this.showEmojiPicker = emojiToggle as boolean;
  }

  typingEvent(isTyping: any) {
    const payload: ChatPayload = {
      event: CHAT_EVENTS.IS_TYPING,
      data: {
        isTyping: isTyping,
        chatId: this.chat?.id,
        userId: this.user?.id,
        jobProUserId: this.user?.jobProUserId,
      },
    };
    this.chatSocketService.emitEvent(payload);
  }

  get chatName() {
    if (this.chat.chatType === CHAT_TYPE.CIRCLE) {
      return `${this.chat.name} Circle`;
    }
    return [...this.teamMembers.values()].map((d) => d.username).join(', ');
  }

  getCallType() {
    if (this.isCircle) {
      return CHAT_CALL_TYPE.CIRCLE;
    }
    if (this.isDM) {
      return CHAT_CALL_TYPE.DM;
    }
    return CHAT_CALL_TYPE.GROUP;
  }

  startVideoCall() {
    if (!this.currentUserId) return;
    this.chatSocketService.startVideoCall(
      this.chat.id ?? '',
      this.getCallType(),
      [this.currentUserId],
      this.chatName
    );
  }

  startAudioCall() {
    if (!this.currentUserId) return;
    this.chatSocketService.startAudioCall(
      this.chat.id ?? '',
      this.getCallType(),
      [this.currentUserId],
      this.chatName
    );
  }

  onSendMessage(message: any) {
    this.sendMessage(message.text, message.file);
  }

  sendMessage(text: string, files: FileDto[]) {
    const message = this.chatSocketService.sendMessage({
      text: text,
      chatId: this.chat.id!,
      files: files,
      mentions: this.mentions,
      isFirstChatMessage: !this.messageCount,
      parentId: this.selectedMessage?.id,
    });
    this.selectedMessage = null;
    this.addMessage$.next(message);
  }

  reply(message: any) {
    this.selectedMessage = message;
  }

  trackByMessage(index: number, item: ChatMessage) {
    return item.id;
  }

  trackByDate(index: number, item: Date | string) {
    return item instanceof Date ? item.getTime() : new Date(item).getTime();
  }

  scrollToParentMessage(id: any) {
    const messageToScrollTo = this.scrollPane.nativeElement.querySelector(
      `[data-message-id="${id}"]`
    );
    if (messageToScrollTo) {
      messageToScrollTo.scrollIntoView({ behavior: 'smooth' });
    }
  }

  parentMessage(messageId?: string) {
    if (!messageId) return;

    const message = (this.chat?.loadedMessages ?? []).find(
      (e: any) => e.id === messageId
    );
    return message;
  }

  setTeamMembers() {
    this.teamMembers = this.chatSocketService.getTeamMembersInChat(
      this.chat?.id,
      this.chat?.users,
      true
    ).members;
  }

  async scrollToBottom(offset = 10000000) {
    if (!this.scrollPane) return;
    const viewport = this.scrollPane.nativeElement;

    viewport.scrollTo({ top: viewport.scrollHeight, left: 0 });
    this.fixScrollToBottom$.next();
  }

  get currentUserId() {
    return this.user?.jobProUserId || this.currentUser?.Id;
  }
}
