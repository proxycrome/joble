import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
  ViewContainerRef,
} from '@angular/core';
import {
  CHAT_EVENTS,
  CHAT_TYPE,
  Chat,
  ChatCall,
  ChatPayload,
  ChatUser,
  PinChatRequest,
} from '../../model/interfaces';
import { ChatSocketService } from '../../services/chat.socket.service';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import { CallService } from 'src/app/suite/features/shared/components/call/services/call.service';
import { environment } from 'src/environments/environments';
import { Router } from '@angular/router';
import { CHAT_BASE_URL } from 'src/app/suite/features/shared/constants/chat';
import { Store } from '@ngrx/store';
import {
  selectTeamMembersInChat,
  updateTeamMemberStatus,
} from '@store/team-member.store';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { CommonModule } from '@angular/common';
import { AvatarModule } from 'src/app/suite/features/shared/components/avatar/avatar.module';
import { TypingUserComponent } from 'src/app/suite/features/shared/components/chat/components/typing-user/typing-user.component';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';
import * as AuthActions from '@store/auth.store';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { ChatService } from 'src/app/suite/features/shared/services/chat.service';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { SvgIconComponent } from 'src/app/suite/features/shared/components/svg-icon/svg-icon.component';
import { ToastrService } from 'ngx-toastr';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmationModalComponent } from '../../../jobble-calendar/modals/confirmation-modal/confirmation-modal.component';
import { removeChat } from '@store/chat';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    AvatarModule,
    TypingUserComponent,
    MatMenuModule,
    SvgIconComponent,
  ],
  selector: 'app-chat-item',
  templateUrl: './chat-item.component.html',
  styleUrls: ['./chat-item.component.scss'],
})
export class ChatItemComponent implements OnInit, OnChanges, OnDestroy {
  @Input() chat!: Chat;
  @Input() activeChatId!: string;
  @Output() selectChat = new EventEmitter<string>();
  @ViewChild(MatMenuTrigger) menuTrigger!: MatMenuTrigger;
  isCalling = false;

  callData: ChatCall | null = null;
  isDetached = false;
  iconBase = environment.assetsIconsBaseUrl;
  isMember = false;
  refresh$ = new BehaviorSubject<boolean>(true);
  user?: ChatUser;
  teamMembers: TeamMemberProfile[] = [];
  unsubscriber = new Subject<void>();
  userUnsubscriber = new Subject<void>();
  currentUser?: UserModel | null;
  timedOutCloser: any;
  processing = false;

  constructor(
    private dialog: MatDialog,
    private chatSocketService: ChatSocketService,
    private callService: CallService,
    private router: Router,
    private store: Store,
    private chatService: ChatService,
    private containerRef: ViewContainerRef,
    private toast: ToastrService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    const chat = changes['chat'];
    if (chat.currentValue !== chat.previousValue) this.refresh$.next(true);
  }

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

    this.chatSocketService.callData$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((callData) => {
        this.callData = callData;
      });

    this.callService.isDetached$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((detached) => {
        this.isDetached = detached;
      });

    this.chatSocketService.activeChatId$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((id) => {
        this.activeChatId = id;
      });

    this.refresh$.subscribe(() => {
      const users = this.chatService.normalizeUsers(this.chat?.users ?? []);
      this.isMember = !!users.find(
        (d) => d.jobProUserId === this.currentUser?.Id
      );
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
          const element: HTMLElement = this.containerRef.element.nativeElement;
          if (members.length === 0) {
            element.style.display = 'none';
            element.dataset['id'] = this.chat.id;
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

  onSelectChat() {
    // this.selectChat.emit(this.chat.id);
    this.router
      .navigateByUrl(`${CHAT_BASE_URL}`, { skipLocationChange: true })
      .then(() => {
        this.router.navigate([`${CHAT_BASE_URL}/${this.chat.id}`]);
      });
  }

  get isCircleMember() {
    if (!this.user) return false;
    return (
      this.isCircle && this.chat.jobProUserIds.includes(this.user.jobProUserId)
    );
  }

  get isCircle() {
    return this.chat.chatType === CHAT_TYPE.CIRCLE;
  }

  get isDM() {
    return this.chat.chatType === CHAT_TYPE.DM;
  }

  // setTeamMembers() {
  //   this.teamMembers = this.chatSocketService.getTeamMembersInChat(
  //     this.chat?.id,
  //     this.chat?.users,
  //     true
  //   ).members;
  // }

  get name() {
    return this.teamMembers
      .map((d) => d.username)
      .filter((d) => !!d)
      .join(', ');
  }

  get chatName() {
    const name = this.isCircle ? this.chat.name || this.name : this.name;
    return name;
  }

  get unReadMessageCount() {
    return this.chat.unReadMessageCount ?? 0;
  }

  get unReadCount() {
    const count = this.unReadMessageCount;
    return count >= 10 ? '+9' : `${count}`;
  }

  get isActiveCall() {
    return (
      this.callData &&
      this.callData.meetingId === this.chat.id &&
      this.isDetached
    );
  }

  get canShowCount() {
    return this.unReadMessageCount > 0 && this.isMember;
  }

  restore(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.callService.restoreDetached$.next();
  }

  get isActive() {
    return this.activeChatId === this.chat.id;
  }

  get canShowStatus() {
    return this.teamMembers.length === 1;
  }

  openDialog() {
    if (this.timedOutCloser) {
      clearTimeout(this.timedOutCloser);
    }
    this.menuTrigger.openMenu();
  }

  closeDialog() {
    this.timedOutCloser = setTimeout(() => {
      this.menuTrigger.closeMenu();
    }, 50);
  }

  togglePin() {
    const data: PinChatRequest = {
      chatId: this.chat.id!,
      isPinned: !this.chat.isPinned,
    };
    this.chatSocketService.emitEvent({ data, event: CHAT_EVENTS.PIN_CHAT });
  }

  confirm(buttonText: string, question: string) {
    return this.dialog
      .open(ConfirmationModalComponent, {
        maxWidth: `350px`,
        data: {
          key: buttonText,
          question,
        },
      })
      .afterClosed();
  }

  // onDeleteChat() {
  //   this.dialog
  //     .open(ConfirmationModalComponent, {
  //       maxWidth: `350px`,
  //       data: {
  //         key: 'Delete Chat',
  //         question: 'Deleting this chat will remove all messages',
  //       },
  //     })
  //     .afterClosed()
  //     .subscribe((canDelete) => {
  //       if (canDelete) this.deleteChat();
  //     });
  // }

  deleteChat() {
    const chatName = this.chatName;

    this.confirm(
      'Delete Chat',
      'Deleting this chat will remove all messages'
    ).subscribe((canDo) => {
      if (canDo) {
        this.chatService.deleteChat(this.chat.id!).subscribe({
          next: (response) => {
            this.toast.success(`${chatName} deleted successfully`);
            this.store.dispatch(removeChat({ chatId: this.chat.id! }));

            debugger;
            if (this.isActive) {
              this.chatSocketService.activeChatId$.next('');
              this.router.navigateByUrl(`${CHAT_BASE_URL}`, {
                skipLocationChange: true,
              });
            }
          },
          error: (err) => {
            this.toast.error(
              'Failed to delete chat. Try again later',
              'Oops!!!'
            );
          },
        });
      }
    });
  }

  leaveChat() {
    this.confirm(
      'Leave Chat',
      `You will no longer see messages from this chat`
    ).subscribe((canDo) => {
      if (canDo) {
        const username = `${this.currentUser?.userProfile.FirstName ?? ''} ${
          this.currentUser?.userProfile.LastName ?? ''
        }`;
        const payload: ChatPayload = {
          event: CHAT_EVENTS.LEAVE_CHAT,
          data: {
            jobProUserId: this.currentUser?.Id,
            chatId: this.chat.id,
            name: this.chat.name,
            username,
          },
        };

        this.chatSocketService.emitEvent(payload);
        const subscription = this.chatSocketService
          .fromEvent()
          .subscribe((payload) => {
            if (payload.event === CHAT_EVENTS.LEAVE_CHAT) {
              this.processing = false;

              if (!payload.error) {
                const message = this.isCircle ? 'circle' : 'group';
                this.toast.info(`You have left the ${message}`);
                this.processing = false;
              }
              subscription.unsubscribe();
            }
          });
      }
    });
  }

  joinChat() {
    if (this.processing) return;
    this.processing = true;
    const data = {
      chatId: this.chat.id,
      username: `${this.currentUser?.userProfile.FirstName ?? ''} ${
        this.currentUser?.userProfile.LastName ?? ''
      }`,
    };

    const payload: ChatPayload = {
      event: CHAT_EVENTS.JOIN_CIRCLE,
      data: data,
    };
    this.chatSocketService.emitEvent(payload);

    const subscription = this.chatSocketService
      .fromEvent()
      .subscribe((payload) => {
        if (payload.event === CHAT_EVENTS.JOIN_CIRCLE) {
          this.processing = false;
          if (!payload.error) {
            this.toast.info(`Joined ${this.chat.name} circle`);
          } else {
            this.toast.error(
              `Failed to add you to the ${this.chat.name} circle`
            );
          }
          subscription.unsubscribe();
        }
      });
  }
}
