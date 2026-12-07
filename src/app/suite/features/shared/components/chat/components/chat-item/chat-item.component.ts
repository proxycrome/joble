import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewContainerRef,
} from '@angular/core';
import * as moment from 'moment';
import {
  CHAT_TYPE,
  Chat,
  ChatMessage,
  ChatUser,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { ChatFormatService } from '../../../../services/chat-format.service';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import { Store } from '@ngrx/store';
import { selectChatById } from '@store/chat/chat.selector';
import { Subject, takeUntil } from 'rxjs';
import { selectTeamMembersInChat } from '@store/team-member.store';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';
import { UserModel } from '../../../../models/user/user.model';
import * as AuthActions from '@store/auth.store';
import { ChatService } from '../../../../services/chat.service';

@Component({
  selector: 'app-chat-item',
  templateUrl: './chat-item.component.html',
  styleUrls: ['./chat-item.component.scss'],
})
export class ChatItemComponent implements OnInit, OnDestroy {
  @Input() chat!: Chat;
  @Output() onSelect = new EventEmitter<Chat>();
  isMember = false;
  lastMessage?: ChatMessage;
  teamMembers: TeamMemberProfile[] = [];
  user?: ChatUser;
  unsubscriber = new Subject<void>();
  userUnsubscriber = new Subject<void>();
  currentUser?: UserModel | null;
  constructor(
    private chatFormatService: ChatFormatService,
    private chatService: ChatService,
    private store: Store,
    private containerRef: ViewContainerRef
  ) {}

  ngOnInit(): void {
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

    const chatId = this.chat.id ?? '';
    this.store
      .select(selectChatById(chatId))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((chat) => {
        const users = this.chatService.normalizeUsers(chat?.users ?? []);
        const user = this.user;

        this.isMember = !!users.find(
          (d) => d.jobProUserId === user?.jobProUserId
        );

        this.lastMessage = chat?.lastMessage;
        this.userUnsubscriber.next();
        this.userUnsubscriber.complete();
        this.userUnsubscriber = new Subject<void>();
        this.store
          .select(
            selectTeamMembersInChat(
              users,
              this.currentUser ? [{ jobProUserId: this.currentUser.Id }] : []
            )
          )
          .pipe(takeUntil(this.userUnsubscriber))
          .subscribe((members) => {
            const element: HTMLElement =
              this.containerRef.element.nativeElement;
            if (members.length === 0) {
              element.dataset['id'] = this.chat.id;
              element.style.display = 'none';
            } else {
              element.style.display = 'block';
            }
            this.teamMembers = members;
          });
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
    this.userUnsubscriber.next();
    this.userUnsubscriber.complete();
  }

  get isDM() {
    return !this.isGroup;
  }

  get isGroup() {
    const users = this.chat.users ?? [];
    return this.chat.chatType === CHAT_TYPE.DM && users.length > 3;
  }

  get isCircle() {
    return this.chat.chatType === CHAT_TYPE.CIRCLE;
  }

  get fullName() {
    const usernames = this.teamMembers.map((d) => d.username).join();

    return this.isCircle ? this.chat.name ?? usernames : usernames;
  }

  get files() {
    if (!this.lastMessage) return [];
    return this.lastMessage.files ?? [];
  }

  get name() {
    const name = this.fullName.substring(0, 15);

    return name + (this.fullName.length > 15 ? '...' : '');
  }

  get unReadCount() {
    return this.chat.unReadMessageCount ?? 0;
  }

  get time() {
    if (!this.lastMessage) return;
    return moment(this.lastMessage.createdAt)
      .format('hh:mm A')
      .replace(/[ ]+?/g, '&nbsp;');
  }

  get text() {
    let text = this.chatFormatService.getMessagePlainText(
      this.lastMessage ?? { text: '' }
    );
    if (!text && this.files.length) {
      text = this.files.length === 1 ? 'Sent file' : 'Sent files';
    }
    return text;
  }

  get canShowCount() {
    return this.unReadCount > 0 && this.isMember;
  }

  select() {
    this.onSelect.emit(this.chat);
  }
}
