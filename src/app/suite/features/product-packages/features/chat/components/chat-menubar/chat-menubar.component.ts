import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import {
  Chat,
  CHAT_CALL_TYPE,
  CHAT_TYPE,
  ChatUser,
} from '../../model/interfaces';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { Store } from '@ngrx/store';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';
import { selectTeamMembersInChat } from '@store/team-member.store';
import { Subject, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environments';
import { ChatSocketService } from '../../services/chat.socket.service';
import { ChatService } from 'src/app/suite/features/shared/services/chat.service';
import { addToSidebar } from '@store/chat-sidebar.store/chat-sidebar.action';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import * as AuthActions from '@store/auth.store';
import { ChatSidebarModes } from 'src/app/suite/features/shared/models/chat';
import { selectChatSidebarByChatId } from '@store/chat-sidebar.store';

@Component({
  selector: 'app-chat-menubar',
  templateUrl: './chat-menubar.component.html',
  styleUrls: ['./chat-menubar.component.scss'],
})
export class ChatMenubarComponent implements OnInit, OnDestroy {
  @Input() chat!: Chat;
  @Input() showBack = false;
  @Output() goBack = new EventEmitter<void>();

  iconAssets = environment.assetsIconsBaseUrl;
  teamMembers: TeamMemberProfile[] = [];
  user?: ChatUser;
  unsubscriber = new Subject<void>();
  currentUser?: UserModel | null;
  isDetailsOpened = false;
  public isCurrentUser = false;

  constructor(
    private readonly chatService: ChatService,
    private readonly chatSocketService: ChatSocketService,
    private readonly store: Store
  ) {}

  ngOnInit(): void {
    const users = this.chatService.normalizeUsers(this.chat?.users ?? []);
    this.isCurrentUser = this.chatService.isMe(users);

    this.store
      .select(AuthActions.selectCurrentUser)
      .subscribe((currentUser) => {
        this.currentUser = currentUser;
      });

    this.store
      .select(selectChatUser)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        this.user = user;
      });

    this.store
      .select(
        selectTeamMembersInChat(
          users,
          this.chatService.excludeCurrentUser(users)
        )
      )
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members) => {
        this.teamMembers = members;
      });

    this.chatSocketService.activeChatId$.subscribe((id) => {
      this.store.select(selectChatSidebarByChatId(id)).subscribe((sidebar) => {
        this.isDetailsOpened = sidebar
          ? sidebar.mode === ChatSidebarModes.Details
          : false;
      });
    });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get isCircle() {
    return this.chatService.isCircle(this.chat);
  }

  get isDM() {
    return this.chatService.isDM(this.chat);
  }

  get isGroupDM() {
    return this.chatService.isGroupDM(this.chat);
  }

  get chatName() {
    if (this.chat.chatType === CHAT_TYPE.CIRCLE) {
      return `${this.chat.name}`;
    }
    return this.teamMembers.map((d) => d.username).join(', ');
  }

  get otherChatUserIds() {
    return (this.chat.users ?? [])
      .filter((d) => d.jobProUserId !== this.user?.jobProUserId)
      .map((d) => d.id);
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

  get currentUserId() {
    return this.user?.jobProUserId || this.currentUser?.Id;
  }

  startVideoCall() {
    if (!this.currentUserId) return;
    this.chatSocketService.startVideoCall(
      this.chat.id ?? '',
      this.getCallType(),
      [this.currentUserId],
      //this.chat.jobProUserIds,
      this.chatName
    );
  }

  startAudioCall() {
    if (!this.currentUserId) return;
    this.chatSocketService.startAudioCall(
      this.chat.id ?? '',
      this.getCallType(),
      [this.currentUserId],
      // this.chat.jobProUserIds,
      this.chatName
    );
  }

  viewProfile() {
    if (this.isGroupDM || this.isCircle || this.teamMembers.length === 0) {
      return;
    }

    this.store.dispatch(
      addToSidebar({
        sidebar: {
          chatId: this.chat.id!,
          jobProUserId: this.teamMembers[0].id ?? '',
          chatUserId: this.otherChatUserIds.at(0)!,
          mode: ChatSidebarModes.Profile,
        },
      })
    );
  }

  viewDetails() {
    this.store.dispatch(
      addToSidebar({
        sidebar: {
          chatId: this.chat.id!,
          jobProUserId: this.teamMembers[0].id ?? '',
          chatUserId: this.otherChatUserIds.at(0)!,
          mode: ChatSidebarModes.Details,
        },
      })
    );
  }

  onGoBack() {
    this.goBack.emit();
  }

  get isMember() {
    return this.chat.jobProUserIds.includes(this.currentUser?.Id ?? '');
  }
}
