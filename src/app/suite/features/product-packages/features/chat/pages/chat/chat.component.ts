import {
  AfterViewInit,
  Component,
  ElementRef,
  OnChanges,
  OnDestroy,
  OnInit,
  QueryList,
  SimpleChanges,
  ViewChild,
  ViewChildren,
} from '@angular/core';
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
  MESSAGE_TYPE,
  TypingUser,
} from '../../model/interfaces';
import {
  Observable,
  takeUntil,
  Subject,
  take,
  BehaviorSubject,
  combineLatest,
} from 'rxjs';
import { ChatSocketService } from '../../services/chat.socket.service';
import { Store } from '@ngrx/store';
import {
  selectChatById,
  selectLoadedMessagesByChatId,
  selectTotalChatMessageCount,
} from '../../../../../../../store-core/store/chat/chat.selector';
import { ActivatedRoute, Router, Event as RouterEvent } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { DataManager } from 'src/app/utils/data-manager';
import * as moment from 'moment';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { AuthService } from 'src/app/suite/features/shared/services/auth.service';
import * as ChatStore from '../../../../../../../store-core/store/chat';
import { ChatService } from 'src/app/suite/features/shared/services/chat.service';
import { CHAT_BASE_URL } from 'src/app/suite/features/shared/constants/chat';
import {
  removeMessageFromDraft,
  saveMessageAsDraft,
  selectDraftMessageById,
} from '@store/draft-message.store';
import { ChatFormatService } from 'src/app/suite/features/shared/services/chat-format.service';
import { selectTeamMembersInChat } from '@store/team-member.store';
import * as ChatMessageStore from '@store/chat-message';
import { addScroll } from '@store/chat-scroll.store';
import { CallService } from 'src/app/suite/features/shared/components/call/services/call.service';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { environment } from 'src/environments/environments';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import * as AuthActions from '@store/auth.store';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss'],
})
export class ChatComponent
  implements AfterViewInit, OnChanges, OnInit, OnDestroy
{
  chat!: Chat;
  teamMembersMap = new Map<string, TeamMemberProfile>();
  page = 0;
  selectedMessage: any;
  options: any;
  dataManager = new DataManager();
  subdomain: string = '';
  user!: ChatUser;
  files: File[] = [];
  mentions: any[] = [];
  resetEditor$ = new Subject<void>();
  setText$ = new BehaviorSubject<string | null>(null);
  toggleMessageSuggection$ = new Subject<boolean>();

  @ViewChild('scrollContainer', { static: false }) scrollContainer!: ElementRef;
  @ViewChild('messageList', { static: false }) messageList!: ElementRef;
  @ViewChildren('messageDiv') messageDivs!: QueryList<ElementRef>;
  @ViewChild('viewPort', { static: false })
  viewPort?: ElementRef<HTMLDivElement>;
  showCall: boolean = false;
  autoJoin = false;
  message = '';
  canShow: boolean = true;
  typingUser!: TypingUser;
  selectedChat$!: Observable<Chat | null | undefined>;
  activeChatId!: string | null;
  loadedMessages$!: Observable<ChatMessage[]>;
  unsubscriber = new Subject<void>();
  processing = false;
  CHAT_TYPE = CHAT_TYPE;
  loadMessages$ = new Subject<void>();
  isRightSidebarOpen = false;
  conversations: ChatMessage[] = [];
  pageSize = 20 as const;
  initialPageSize = 30;
  draftFiles: FileDto[] = [];
  processFiles$ = new Subject<File[]>();
  userUnsubscriber = new Subject<void>();
  teamMembers: TeamMemberProfile[] = [];

  @ViewChild(CdkVirtualScrollViewport) viewport?: CdkVirtualScrollViewport;
  public messageCount = 0;
  public totalMessageCount = 0;
  public hasMessages = false;
  public views = { isMain: false, isGallery: false };
  public iconAssets = environment.assetsIconsBaseUrl;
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
  public isCurrentUser = false;

  constructor(
    private store: Store,
    private chatSocketService: ChatSocketService,
    private chatService: ChatService,
    private activatedRoute: ActivatedRoute,
    private toastr: ToastrService,
    private notifier: NotifierService,
    private auth$: AuthService,
    private router: Router,
    private chatFormatService: ChatFormatService,
    private callService: CallService
  ) {}

  ngAfterViewInit(): void {
    if (this.viewPort) {
      this.viewPort.nativeElement.onscroll = () => this.fixScroll$.next();
    }
  }

  ngOnChanges(change: SimpleChanges): void {}

  ngOnInit() {
    this.store
      .select(AuthActions.selectCurrentUser)
      .subscribe((currentUser) => {
        this.currentUser = currentUser;
      });

    const tab = this.activatedRoute.snapshot.queryParams['tab'];
    this.setView(tab ? tab : ChatViews.Main);

    this.activeChatId = this.activatedRoute.snapshot.params['id'];
    combineLatest([
      this.store.select(selectTotalChatMessageCount(this.activeChatId!)),
      this.store.select(
        ChatMessageStore.selectMessageCount(this.activeChatId!)
      ),
    ])
      .pipe(takeUntil(this.unsubscriber))
      .subscribe(([totalCount, messageCount]) => {
        this.totalMessageCount = totalCount;
        this.messageCount = messageCount;
        this.hasMessages = this.totalMessageCount > 0;
        if (messageCount > totalCount) {
          this.store.dispatch(
            ChatStore.updateChat({
              update: { changes: { messageCount }, id: this.activeChatId! },
            })
          );
        }
      });

    this.chatSocketService.userSubject$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        this.user = user!;
      });

    this.chatSocketService.teamMembers$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members) => {
        if (members) {
          this.teamMembersMap = members;
        }
      });

    this.chatSocketService
      .onInit()
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((init) => {
        if (init) {
          this.chatSocketService
            .fromEvent()
            .pipe(takeUntil(this.unsubscriber))
            .subscribe((payload) => {
              if (payload.event === CHAT_EVENTS.GET_CHAT_PAGINATED_MESSAGES) {
                this.notifier.loading.next(false);
              }

              switch (payload.event) {
                case CHAT_EVENTS.CREATE_CHAT:
                  this.startChat(payload.data);
                  break;
                case CHAT_EVENTS.NEW_MESSAGE:
                  this.addNewMessage(payload.data);
                  break;
              }
            });
        }
      });

    const messageId = this.activatedRoute.snapshot.fragment;
    this.resetEditor$.next();
    this.store
      .select(selectDraftMessageById(this.activeChatId ?? ''))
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

    this.chat = null as any;
    this.page = 0;
    this.selectedMessage = null;
    this.toggleMessageSuggection$.next(false);
    this.chatService
      .switchChat(this.activeChatId!)
      .subscribe({ next: () => {}, error: () => {} });
    this.chatSocketService.activeChatId$.next(this.activeChatId!);

    this.loadedMessages$ = this.store.select(
      selectLoadedMessagesByChatId(this.activeChatId!)
    )!;
    this.loadedMessages$.pipe(take(1)).subscribe((messages) => {
      const message = messages.find((d) => d.id === messageId);
      if (message) this.reply(message);
    });

    this.store
      .select(selectChatById(this.activeChatId!))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((chat) => {
        const users = this.chatService.normalizeUsers(chat?.users ?? []);
        this.chat = chat!;
        this.isCurrentUser = this.chatService.isMe(users);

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
      .select(ChatMessageStore.selectSortedMessagesByChatId(this.activeChatId!))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((messages) => {
        this.conversations = messages;
      });

    this.chatSocketService.showReceiverCallModal
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((callState: boolean) => {
        this.showCall = callState;
      });

    this.auth$.subdomain
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((subdomain) => {
        this.subdomain = subdomain;
      });

    this.activatedRoute.queryParamMap
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((paramMap) => {
        const tab: any = paramMap.get('tab');
        this.setView(tab ? tab : ChatViews.Main);
      });

    this.chatService.saveScrollPoint
      .pipe(takeUntil(this.unsubscriber))
      .subscribe(() => {
        this.saveScrollPoint();
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
    this.userUnsubscriber.next();
    this.userUnsubscriber.complete();
  }

  showDate(value: string | Date, nextValue: string | Date | undefined) {
    const date = new Date(moment(value).format('YYYY-MM-DD')).getTime();
    const nextDate = nextValue
      ? new Date(moment(nextValue).format('YYYY-MM-DD')).getTime()
      : 0;
    return date !== nextDate;
  }

  typingEvent(isTyping: any) {
    const payload: ChatPayload = {
      event: CHAT_EVENTS.IS_TYPING,
      data: {
        isTyping: isTyping,
        chatId: this.chat.id,
        userId: this.user.id,
        jobProUserId: this.user.jobProUserId,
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
    if (this.isDM()) {
      return CHAT_CALL_TYPE.DM;
    }
    return CHAT_CALL_TYPE.GROUP;
  }

  startVideoCall() {
    this.chatSocketService.startVideoCall(
      this.chat.id ?? '',
      this.getCallType(),
      this.chat.jobProUserIds,
      this.chatName
    );
  }

  startAudioCall() {
    this.chatSocketService.startAudioCall(
      this.chat.id ?? '',
      this.getCallType(),
      this.chat.jobProUserIds,
      this.chatName
    );
  }

  async scrollToBottom(offset = 10000000) {
    if (!this.viewPort) return;
    const viewport = this.viewPort.nativeElement;

    viewport.scrollTo({ top: viewport.scrollHeight, left: 0 });
    this.fixScrollToBottom$.next();
  }

  reply(message: any) {
    this.selectedMessage = message;
  }

  setMentions(mentions: any) {
    this.mentions = mentions;
  }

  setMessage(message: any) {
    this.sendMessage(message.text, message.file);
  }

  async sendMessage(text: string, files: FileDto[]) {
    const message = this.chatSocketService.sendMessage({
      chatId: this.chat.id!,
      files,
      text,
      mentions: this.mentions,
      isFirstChatMessage: this.messageCount <= 1,
      parentId: this.selectedMessage?.id,
    });
    this.addMessage$.next(message);
  }

  cancelReply(value?: any) {
    this.selectedMessage = null;
  }

  isDM() {
    if (!this.chat || !this.chat.users) return false;

    const chatType = this.chat.chatType;
    const users = this.chat.users;
    return users.length == 2 && chatType === CHAT_TYPE.DM;
  }

  isGroupDM() {
    if (!this.chat || !this.chat.users) return false;

    const chatType = this.chat.chatType;
    const users = this.chat.users;
    return users.length > 2 && chatType === CHAT_TYPE.DM;
  }

  getTeamMember() {
    const id =
      this.chat.jobProUserIds.find((d) => d !== this.user.jobProUserId) || '';
    return this.teamMembersMap.get(id);
  }

  get dmChatUser() {
    return (this.chat.users ?? []).find(
      (d) => d.jobProUserId !== this.user.jobProUserId
    );
  }

  getMemberInitial() {
    const username = this.getTeamMember()?.username || '';
    return username.substring(0, 2).toUpperCase();
  }

  getMemberProfilePicture() {
    return this.getTeamMember()?.profilePictureUrl || '';
  }

  get isCircle() {
    return this.chat.chatType === CHAT_TYPE.CIRCLE;
  }

  get isCircleMember() {
    return (
      this.isCircle && this.chat.jobProUserIds.includes(this.user.jobProUserId)
    );
  }

  get isMember() {
    return this.chat.jobProUserIds.includes(this.user.jobProUserId);
  }

  canChat() {
    return (
      this.isCircleMember ||
      this.isDM() ||
      this.isGroupDM() ||
      this.isCurrentUser
    );
  }

  canShowAvatar(index = 0, messages: ChatMessage[]): boolean {
    const currentMessage = messages[index];
    const nextMessage = messages[index + 1];
    const currentTime = new Date(
      currentMessage?.createdAt ?? Date.now()
    ).getTime();

    if (
      nextMessage &&
      (nextMessage.isSystemGenerated ||
        nextMessage.isDeleted ||
        nextMessage.messageType === MESSAGE_TYPE.CALL)
    ) {
      return true;
    }
    if (nextMessage !== undefined) {
      if (
        currentMessage.senderJobProUserId === nextMessage.senderJobProUserId
      ) {
        const nextTime = new Date(nextMessage?.createdAt ?? 0).getTime();
        const timeDifference = (currentTime - nextTime) / (1000 * 60);
        return timeDifference > 5;
      } else {
        return true;
      }
    } else {
      return true;
    }
  }

  viewProfile() {
    this.chatSocketService.viewProfile(this.dmChatUser, this.chat.id);
  }

  onGoBack() {
    if (this.views.isGallery) {
      const canReload =
        !this.previousView || this.previousView === ChatViews.Gallery;
      this.setView(ChatViews.Main);
      this.router.navigate([], { queryParams: {} }).then(() => {
        if (canReload) {
          this.reload$.next();
        }
      });
      return;
    }
    this.chatSocketService.activeChatId = '';
    this.router.navigateByUrl(CHAT_BASE_URL);
  }

  get isOtherUserTyping() {
    return (
      this.chat.typingUser?.isTyping &&
      this.chat.typingUser?.userId !== this.user.id
    );
  }

  setText(message: string) {
    this.setText$.next(message);
  }

  saveToDraft({ text, files }: { text: string; files: FileDto[] }) {
    if (!text && files.length === 0) {
      this.store.dispatch(removeMessageFromDraft({ id: this.chat.id! }));
      return;
    }
    this.store.dispatch(
      saveMessageAsDraft({
        message: {
          chatId: this.chat.id,
          text,
          files,
        },
      })
    );
  }

  processFiles(files: File[]) {
    this.processFiles$.next(files);
  }

  get currentUserId() {
    return this.user?.jobProUserId || this.currentUser?.Id;
  }

  startChat(chat: Chat) {
    const callData = this.callService.initiateCall$.value;

    if (callData && this.currentUserId) {
      this.callService.startCall(
        chat.id!,
        CHAT_CALL_TYPE.DM,
        [this.currentUserId]
        //chat.jobProUserIds
      );
      this.callService.initiateCall$.next(null);
    } else {
      this.router
        .navigateByUrl(`${CHAT_BASE_URL}`, { skipLocationChange: true })
        .then(() => {
          this.router.navigate([`${CHAT_BASE_URL}/${chat.id}`]);
        });
    }
  }

  saveScrollPoint() {
    const element = this.scrollContainer.nativeElement as HTMLElement;
    this.store.dispatch(
      addScroll({
        scroll: {
          chatId: this.activeChatId!,
          top: element.scrollTop,
        },
      })
    );
  }

  setView(mode: ChatViews) {
    this.previousView = this.currentView;
    this.currentView = mode;
    switch (mode) {
      case ChatViews.Gallery:
      case ChatViews.Main:
        this.views.isGallery = mode === ChatViews.Gallery;
        this.views.isMain = mode === ChatViews.Main;
        break;
    }
  }

  addNewMessage(message: ChatMessage) {
    if (message.chatId === this.chat.id) {
      if (
        message.isSystemGenerated ||
        message.messageType === MESSAGE_TYPE.CALL ||
        message.senderJobProUserId !== this.currentUser?.Id
      ) {
        this.addMessage$.next(message);
      }
    }
  }

  get showScrollToBottom() {
    return (
      !this.isEndOfPage &&
      this.itemCount > 0 &&
      this.views.isMain &&
      this.hasMessages &&
      this.isMember
    );
  }

  checkScrollable(event: Event) {
    const element = event.currentTarget as HTMLElement;
    this.isScrollable = element.scrollHeight > element.clientHeight;
  }

  onJoin() {
    console.log('Joined...');
    console.log('Message Count::', this.messageCount);
    console.log('Total Message Count::', this.totalMessageCount);
    this.hasMessages = false;
    // setTimeout(() => {
    //   this.hasMessages = (this.chat.messageCount ?? 0) > 0;
    // }, 100);
  }
}
