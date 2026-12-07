import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  HostListener,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { BehaviorSubject, Observable, Subject, takeUntil } from 'rxjs';
import {
  CHAT_EVENTS,
  CHAT_TYPE,
  Chat,
  ChatCall,
  ChatMessage,
  ChatPayload,
  ChatUser,
  PaginatedMessageResponse,
  TypingUser,
} from '../../model/interfaces';
import {
  selectAllChats,
  selectAllChatSortedByLastMessageTimestamp,
  selectChatById,
  selectChatEntities,
  selectPageNumberForChat,
  selectUnreadMessageCountForChat,
} from '../../../../../../../store-core/store/chat/chat.selector';
import * as ChatActions from '../../../../../../../store-core/store/chat/chat.actions';
import { MatDialog } from '@angular/material/dialog';
import { ChannelToolsComponent } from '../../components/channel-tools/channel-tools.component';
import { CreateChannelComponent } from '../../../../../shared/components/chat/modals/create-channel/create-channel.component';
import { ConnectionRequestComponent } from '../../components/connection-request/connection-request.component';
import { InvitePeopleComponent } from '../../components/invite-people/invite-people.component';
import { UserService } from '../../services/user.service';
import {
  TeamMemberProfile,
  ChatTeamMembers,
} from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { ToastrService } from 'ngx-toastr';
import { ChatSocketService } from '../../services/chat.socket.service';
import {
  fetchScheduledMessagesFailure,
  fetchScheduledMessagesSuccess,
  selectAllScheduledMesages,
} from '@store/schedule-message.store';
import { ScheduleMessageService } from 'src/app/suite/features/shared/services/schedule-message.service';
import { ScheduledMessageModel } from 'src/app/suite/features/shared/models/chat/message-schedule';
import * as moment from 'moment';
import {
  JobChatDashboardMainViews,
  JobChatDashboardViews,
} from '../../model/job-chat-dashboard-views';
import * as ChatActivityActions from '@store/chat-activity.store';
import { ChatActivityModel } from 'src/app/suite/features/shared/models/chat/chat-activity';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { environment } from 'src/environments/environments';
import { ProfileSettingModalComponent } from 'src/app/suite/features/shared/modals/profile-setting-modal/profile-setting-modal.component';
import { IdService } from 'src/app/suite/features/shared/services/id.service';
import { ChatBotService } from 'src/app/suite/features/shared/services/chat-bot.service';
import { CHAT_BASE_URL } from 'src/app/suite/features/shared/constants/chat';
import { AiOnboardingStep3Component } from 'src/app/suite/features/shared/modals/ai-onboarding-modals/ai-onboarding-step3/ai-onboarding-step3.component';
import { AiOnboardingService } from 'src/app/suite/features/shared/services/ai-onboarding.service';

@Component({
  selector: 'app-jobchat-dashboard',
  templateUrl: './jobchat-dashboard.component.html',
  styleUrls: ['./jobchat-dashboard.component.scss'],
})
export class JobchatDashboardComponent implements OnInit, OnDestroy {
  activeChatId = '';
  chatMessages$!: Observable<ChatMessage[]>;
  selectedChatId = '';
  chats: Chat[] = [];
  circles: Chat[] = [];
  dms: Chat[] = [];
  toggle = false;
  navBarStyle = {
    'padding-top': '0',
    width: '100%',
  };
  isMenuOpen = false;
  showDialog = false;
  selectedColorIndex!: number;
  currentUserCardBackground: string = '';
  simpleColors: string[] = [
    '#55B2FE',
    '#260E2B',
    '#EA7676',
    '#A48E6E',
    '#F2B369',
    '#5A2962',
    '#48EF2D',
    '#D4D818',
    '#3E54C2',
    '#7A129E',
    '#F3D3D5',
    '#14C6BB',
    '#C0F9F5',
    '#C828C1',
    '#1D5A0D',
  ];
  dialogCount: any;
  chatTypingState: Map<string, boolean> = new Map();

  showGroupMessageSearch = false;

  showPrivateMessageSearch = false;
  imgHasError = false;
  showNewMessageAlert: any;
  user!: ChatUser;
  teamMembers: ChatTeamMembers[] = [];
  teamMembersUserNames = new Map<string, TeamMemberProfile>(
    new Map(JSON.parse(localStorage.getItem('teamMembersMap')!))
  );
  activeChat!: Chat | null;

  page: any;
  loadingTeamMembers!: boolean;
  forceToBottom = false;
  showLoading = true;
  colorPref = '';
  showJoinSubject: BehaviorSubject<boolean> = new BehaviorSubject(false);
  loadInterval!: any;
  chatTeamMembersMap = new Map<string, { members: any[]; size: number }>();
  chatBot = {
    username: 'Britney',
    profilePictureUrl: 'assets/images/chat_bot_avatar.png',
    id: 'chat-bot',
  };
  scrollable = false;
  unsubscriber = new Subject<void>();
  scheduledMessagesDB: ScheduledMessageModel[] = [];
  scheduledMessages: ScheduledMessageModel[] = [];
  scheduledMessagesLoaded = false;
  JobChatDashboardViews = JobChatDashboardViews;
  activityUnReadCount = 0;
  showScheduleMessageSearch = false;
  isShowRightBar!: boolean;
  showToggle!: boolean;
  toggleIconUrl: string = 'right-sidebar-arrow.png';
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  screenWidth!: number;
  views = {
    sidebar: false,
    main: false,
  };

  constructor(
    private activatedRoute: ActivatedRoute,
    private chatSocketService: ChatSocketService,
    private router: Router,
    private dialog: MatDialog,
    private store: Store,
    private toastr: ToastrService,
    private scheduleMessageService: ScheduleMessageService,
    private uiService: UiStateService,
    private idService: IdService,
    private chatBotService: ChatBotService,
    private aiOnboardingService: AiOnboardingService
  ) {
    this.uiService.isShowRightBar$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((res) => {
        this.isShowRightBar = res;
      });
    this.getScreenWidth();
  }

  ngOnInit() {
    this.setMainView(JobChatDashboardMainViews.Sidebar);
    this.chatSocketService.userSubject$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        if (user) {
          this.user = user;
          this.showLoading = false;
        }
      });

    if (!this.user) this.showLoading = true;

    this.chatSocketService.teamMembers$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((teamMembersUserNames) => {
        this.teamMembersUserNames = teamMembersUserNames!;
      });

    this.currentUserCardBackground = this.user?.colorPreference!;
    this.initChat();
    this.router.events.pipe(takeUntil(this.unsubscriber)).subscribe((event) => {
      if (event instanceof NavigationEnd) this.initChat();
    });

    this.store
      .select(selectAllChatSortedByLastMessageTimestamp)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((chats) => {
        if (chats.length > 0) {
          this.chats = chats;
          if (this.activeChatId && !this.activeChat) {
            this.activeChat = this.chats.find(
              (chat) => chat.id == this.activeChatId
            )!;
          }

          this.circles = [];
          this.dms = [];

          chats.forEach((chat) => {
            switch (chat.chatType) {
              case CHAT_TYPE.CIRCLE:
                this.circles.push(chat);
                break;
              case CHAT_TYPE.DM:
                this.dms.push(chat);
                break;
            }
          });
        } else {
          this.loadUserChats();
        }
      });

    this.chatSocketService
      .fromEvent()
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((payload) => {
        if (payload.error) {
          this.handleSocketError(payload);
          return;
        }
        switch (payload.event) {
          case CHAT_EVENTS.GET_USER_DATA:
            this.getUserData(payload.data);
            break;

          case CHAT_EVENTS.GET_CHATS_WITH_UNREAD_COUNT:
            this.getChatWithUnReadCount(payload.data);
            break;
          case CHAT_EVENTS.GET_ALL_UNREAD_MESSAGES:
            this.getAllUnReadMessages(payload.data);
            break;
          case CHAT_EVENTS.ANSWER_CALL:
            this.answerCall(payload.data);
            break;
          case CHAT_EVENTS.CREATE_CHAT:
            this.chatCreated(payload.data);
            break;
          case CHAT_EVENTS.DECLINE_CALL:
            this.declineCall(payload.data);
            break;
          case CHAT_EVENTS.UPDATE_COLOR_PREFERENCE:
            this.handleUpdateColorPreferenceResponse(payload.data);
            break;
          case CHAT_EVENTS.END_CALL:
            this.endCall(payload.data);
            break;
          case CHAT_EVENTS.INITIATE_CALL:
            this.newCall(payload.data);
            break;
          case CHAT_EVENTS.IS_RECORDING:
            this.isRecording(payload.data);
            break;
          case CHAT_EVENTS.REMOVE_USER_FROM_CHAT:
            this.removeUserFromChat(payload.data);
            break;
          default:
          // silent
        }
      });

    this.store
      .select(selectAllScheduledMesages)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((messages) => {
        this.scheduledMessages = messages;
        this.scheduledMessagesDB = messages;
      });

    this.store
      .select(ChatActivityActions.selectUnReadCount)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((count) => {
        this.activityUnReadCount = count;
      });

    this.chatSocketService.activeChatId$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((id) => (this.activeChatId = id));
    this.loadScheduledMessages();
    this.loadActivities();
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  initChat() {
    if (this.router.url === CHAT_BASE_URL) {
      this.activeChatId = this.chatSocketService.activeChatId;
      if (this.activeChatId) {
        // this.selectChat(this.activeChatId);
        this.router.navigate(['/suite/pkg/jobchat', this.activeChatId]);
        this.setMainView(JobChatDashboardMainViews.Main);
      } else {
        this.setMainView(JobChatDashboardMainViews.Sidebar);
      }
    } else {
      this.setMainView(JobChatDashboardMainViews.Main);
    }
  }

  // updateReadStatus(message: ChatMessage) {
  //   this.store.dispatch(
  //     ChatActions.updateReadStatus({ updatedMessage: message })
  //   );
  // }
  removeUserFromChat(chat: Chat) {
    const found = chat.jobProUserIds.find((id) => this.user.jobProUserId == id);

    if (!found && chat.isPrivate) {
      this.store.dispatch(ChatActions.deleteChat({ chatId: chat.id! }));

      setTimeout(() => {
        this.activeChatId = '';
        this.activeChat = null;
      }, 1000);
    } else {
      this.store.dispatch(ChatActions.AddOrUpdateChat({ chat: chat }));
    }
  }
  handleUpdateColorPreferenceResponse(data: ChatUser) {
    if (data) {
      const user = {
        ...data,
        colorPreference: this.colorPref || data.colorPreference,
      };
      this.chatSocketService.userSubject$.next(user);
      localStorage.setItem('cuser', JSON.stringify(user));
    }
  }

  getUserData(data: ChatUser) {
    this.user = data;
    if (data) localStorage.setItem('cuser', JSON.stringify(data));
  }

  togglePrivateSearch() {
    this.showPrivateMessageSearch = !this.showPrivateMessageSearch;
  }
  toggleGroupSearch() {
    this.showGroupMessageSearch = !this.showGroupMessageSearch;
  }
  searchGroups(searchParam: any) {
    if (searchParam !== '') {
      this.circles = this.chats.filter(
        (chat: Chat) =>
          chat?.name?.toLowerCase()?.includes(searchParam.toLowerCase()) &&
          chat.chatType == CHAT_TYPE.CIRCLE
      );
    } else {
      this.circles = this.chats.filter(
        (chat) => chat.chatType == CHAT_TYPE.CIRCLE
      );
    }
  }
  searchPrivateMembers(searchParam: any) {
    if (searchParam !== '') {
      const term = searchParam.toLowerCase();
      this.dms = this.chats.filter((dm: Chat) => {
        const user = dm?.users?.find((d) =>
          this.teamMembersUserNames
            .get(d.jobProUserId)
            ?.username?.toLowerCase()
            ?.includes(term)
        );
        return user && dm.chatType == CHAT_TYPE.DM;
      });
    } else {
      this.dms = this.chats.filter((chat) => chat.chatType == CHAT_TYPE.DM);
    }
  }
  navToSettings() {
    // this.router.navigate(['/suite/pkg/project/settings']);
    this.idService.openId();
  }
  onMenuClosed(): void {
    this.isMenuOpen = false;
  }

  onMenuOpened(): void {
    this.isMenuOpen = true;
  }

  showFallBack() {
    this.imgHasError = true;
  }

  textColor(color: string): string {
    if (color !== undefined) {
      const hexColor = color.slice(1);
      const red = parseInt(hexColor.substring(0, 2), 16);
      const green = parseInt(hexColor.substring(2, 4), 16);
      const blue = parseInt(hexColor.substring(4, 6), 16);
      const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
      return luminance > 0.7 ? '#000000' : '#FFFFFF';
    } else {
      return '';
    }
  }

  @HostListener('document:click', ['$event'])
  onClick(event: MouseEvent): void {
    if (this.isMenuOpen) {
      this.isMenuOpen = false;
    }
  }

  addConnection() {
    this.dialog.open(ConnectionRequestComponent, {
      height: 'auto',
      // width: '500px',
      data: { user: this.user },
    });
  }

  updateColorPreference(color: string) {
    this.colorPref = color;
    const payload: ChatPayload = {
      event: CHAT_EVENTS.UPDATE_COLOR_PREFERENCE,
      data: {
        colorPreference: color,
        id: this.user.id,
        jobProUserId: this.user.jobProUserId,
      },
    };
    this.chatSocketService.emitEvent(payload);
  }

  showInvitePeopleModal() {
    this.dialog.open(InvitePeopleComponent);
  }

  updateUnreadMessageCount(chatId: string, count: number): void {
    const initialCount = this.getUnreadMessageCount(chatId);
  }

  showChannelToolsDialog(tab: any) {
    const activeTab = tab as string;
    this.dialog.open(ChannelToolsComponent, {
      height: 'auto',
      width: '500px',
      data: {
        activeTab: activeTab,
        chat: this.activeChat,
        teamMembersMap: this.teamMembersUserNames,
      },
    });
  }

  showCreateDialog() {
    this.dialog
      .open(CreateChannelComponent, {
        height: 'auto',
        width: '500px',
        data: { user: this.user },
      })
      .afterClosed()
      .subscribe((chat) => {
        if (chat) {
          this.showDialog = false;
        }
      });
  }
  selectSimpleColor(index: number) {
    this.selectedColorIndex = index;
    this.currentUserCardBackground = this.simpleColors[index];
    this.updateTextColor();
  }

  updateTextColor(): void {
    this.updateColorPreference(this.currentUserCardBackground);
  }

  getUnreadMessageCount(chatId: string): Observable<number> {
    // Use the selector to get the unread message count for the specified chat
    const unreadMessageCount = this.store.select(
      selectUnreadMessageCountForChat(chatId)
    );

    return unreadMessageCount;
  }

  updatePageNumber(chatId: string, pageNumber: number): void {
    this.store.dispatch(ChatActions.updatePageNumber({ chatId, pageNumber }));
  }

  getPageNumber(chatId: string): Observable<number> {
    const pageNumber = this.store
      .select(selectPageNumberForChat(chatId))
      .pipe();

    return pageNumber;
  }

  answerCall(data: any) {
    // throw new Error('Method not implemented.');
  }
  declineCall(data: any) {
    // throw new Error('Method not implemented.');
  }

  endCall(data: any) {
    // throw new Error('Method not implemented.');
  }

  newCall(data: ChatCall) {}

  isRecording(data: any) {
    // throw new Error('Method not implemented.');
  }

  handleSocketError(payload: ChatPayload) {
    if (
      payload.event == CHAT_EVENTS.CREATE_CHAT ||
      payload.event == CHAT_EVENTS.CHAT_CREATED
    )
      this.toastr.error(payload.error);
  }

  getAllUnReadMessages(data: any) {
    // throw new Error('Method not implemented.');
  }

  chatCreated(data: Chat) {
    this.store.dispatch(ChatActions.createChat({ chat: data }));
    // this.selectChat(data.id as string);
    this.router.navigate(['/suite/pkg/jobchat', data.id]);
  }

  getChatWithUnReadCount(chats: Chat[]) {}

  // selectChat(chatId: string, messageId?: string) {
  //   if (chatId) {
  //     if (!this.setView(chatId)) {
  //       this.showDialog = false;
  //       this.router.navigate(['/suite/pkg/jobchat', chatId], {
  //         fragment: messageId,
  //       });
  //       this.activeChatId = chatId;
  //       this.chatSocketService.activeChatId = chatId;
  //       this.activeChat = this.chats.find((chat) => chat.id == chatId)!;

  //       this.store.dispatch(
  //         ChatActions.updateSelectedChatId({ selectedChatId: chatId })
  //       );

  //       this.store.dispatch(
  //         ChatActions.clearUnreadMessageCount({ chatId: chatId })
  //       );

  //       this.store.select(selectChatById(chatId)).subscribe((chat) => {
  //         this.chatSocketService.totalPages =
  //           chat?.messageCount! > 0
  //             ? Math.ceil(chat?.messageCount! / this.chatSocketService.pageSize)
  //             : 1;
  //         this.activeChat = chat!;
  //       });
  //       this.setForceToBottom();
  //     }
  //   }
  // }

  reload() {
    window.location.reload();
  }

  searchScheduledMessages(text: any) {
    const term = text.toLowerCase();
    this.scheduledMessages = this.scheduledMessagesDB.filter((d) => {
      const name = d.chat?.name?.toLowerCase();
      return name?.includes(term);
    });
  }

  toggleScheduleMessagesSearch() {
    this.showScheduleMessageSearch = !this.showScheduleMessageSearch;
  }

  loadUserChats() {
    const payload: ChatPayload = {
      event: CHAT_EVENTS.GET_CHATS_WITH_UNREAD_COUNT,
      data: {},
    };
    this.chatSocketService.emitEvent(payload);
  }

  // getTeamMembers(chatId?: string, users?: ChatUser[]): any[] {
  //   chatId = chatId || '';
  //   users = users || [];
  //   const data = this.chatTeamMembersMap.get(chatId);
  //   if (data && data.size === users?.length) return data.members;
  //   const record = {
  //     size: users.length,
  //     members: users
  //       .filter((d) => d.id !== this.user.id)
  //       .map((d) => this.teamMembersUserNames.get(d.jobProUserId))
  //       .filter((d) => !!d),
  //   };

  //   this.chatTeamMembersMap.set(chatId, record);

  //   return record.members;
  // }

  setForceToBottom() {
    this.forceToBottom = true;
    setTimeout(() => {
      this.forceToBottom = false;
    }, 500);
  }

  get isChatBot() {
    return this.activeChatId === JobChatDashboardViews.AI_ASSISTANT;
  }

  get isActivities() {
    return this.activeChatId === JobChatDashboardViews.Activities;
  }

  get isChat() {
    return !this.isChatBot && !this.isActivities && !this.isPinnedMessages;
  }

  get isPinnedMessages() {
    return this.activeChatId === JobChatDashboardViews.PinnedMessages;
  }

  setView(mode: string) {
    let canSetView = false;

    switch (mode) {
      case JobChatDashboardViews.AI_ASSISTANT:
      case JobChatDashboardViews.Activities:
      case JobChatDashboardViews.PinnedMessages:
        canSetView = true;
    }

    if (canSetView) {
      this.activeChatId = mode;
      this.chatSocketService.activeChatId = this.activeChatId;
      this.router.navigate(['/suite/pkg/jobchat', this.activeChatId]);
    }
    this.setMainView(JobChatDashboardMainViews.Main);
    return canSetView;
  }

  setMainView(mode: JobChatDashboardMainViews) {
    this.views.main = mode === JobChatDashboardMainViews.Main;
    this.views.sidebar = mode === JobChatDashboardMainViews.Sidebar;
  }

  loadScheduledMessages() {
    this.scheduleMessageService.getSchedules().subscribe({
      next: (schedules) => {
        this.scheduledMessagesLoaded = true;
        this.store.dispatch(fetchScheduledMessagesSuccess({ schedules }));
      },
      error: (err) => {
        this.store.dispatch(fetchScheduledMessagesFailure({ err }));
      },
    });
  }

  editScheduledMessage(scheduledMessage: ScheduledMessageModel) {
    this.scheduleMessageService.openSchedule({
      chatId: scheduledMessage.chatId,
      scheduledMessage,
    });
  }

  addScheduledMessage() {
    this.scheduleMessageService.openSchedule({});
  }

  getScheduleMessageDays(schedule: ScheduledMessageModel) {
    return schedule.days.map((d) => d.substring(0, 3)).join(', ');
  }

  getScheduleMessageTime(schedule: ScheduledMessageModel) {
    const now = new Date();
    const time = schedule.time; //.replace('Z', '');
    return moment(
      `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()} ${time}`
    ).toDate();
  }

  get userProfile() {
    return this.teamMembersUserNames.get(this.user.jobProUserId);
  }

  gotoChatFromActivity(activity: ChatActivityModel) {
    const chatId = `${activity.chat.id}`;
    const messageId = activity.message.id;
    // this.selectChat(chatId, messageId);
    this.router.navigate(['/suite/pkg/jobchat', chatId], {
      fragment: messageId,
    });
  }

  getMousePosition(event: any) {
    const sizeToShowIcon = this.screenWidth - 40;
    if (event.x > sizeToShowIcon) {
      this.showToggle = true;
    } else {
      this.showToggle = false;
    }
  }

  toggleIcon() {
    this.uiService.changeIsShowRightBar(true);
  }

  changeImageUrl() {
    this.toggleIconUrl = 'direction-left.png';
  }

  resetImageUrl() {
    this.toggleIconUrl = 'right-sidebar-arrow.png';
  }

  loadActivities() {
    this.store.dispatch(
      ChatActivityActions.fetchChatActivities({ page: 0, pageNumber: 20 })
    );
  }

  get activityUnReadCountMsg() {
    return this.activityUnReadCount >= 10
      ? `+9`
      : `${this.activityUnReadCount}`;
  }

  onGoBack() {
    this.activeChatId = '';
    this.chatSocketService.activeChatId = '';
    this.setMainView(JobChatDashboardMainViews.Sidebar);
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.getScreenWidth();
  }

  getScreenWidth() {
    this.screenWidth = window.innerWidth;
  }

  openProfileSetting() {
    this.aiOnboardingService.changeStep(2);
  }

  get jobProUserId() {
    return this.user?.jobProUserId;
  }

  getTeamMembers(chat: Chat) {
    return this.chatSocketService.getTeamMembersInChat(chat.id, chat.users)
      .members;
  }
}
