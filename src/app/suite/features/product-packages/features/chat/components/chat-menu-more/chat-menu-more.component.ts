import {
  Component,
  EventEmitter,
  Input,
  Output,
  ViewEncapsulation,
} from '@angular/core';
import {
  Chat,
  CHAT_EVENTS,
  ChatMessage,
  ChatPayload,
  ChatTabItems,
  ChatUser,
} from '../../model/interfaces';
import { environment } from 'src/environments/environments';
import { ChatService } from 'src/app/suite/features/shared/services/chat.service';
import { MessageDialogService } from 'src/app/suite/features/shared/components/message-dialog/services/message-dialog.service';
import { MessageDialogTypes } from 'src/app/suite/features/shared/components/message-dialog/models/message-dialog-enums';
import { ChatSocketService } from '../../services/chat.socket.service';
import { ToastrService } from 'ngx-toastr';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { MatDialog } from '@angular/material/dialog';
import { PinnedMessagesComponent } from '../pinned-messages/pinned-messages.component';
import { ChannelToolsComponent } from '../channel-tools/channel-tools.component';
import { GroupToCircleComponent } from 'src/app/suite/features/shared/components/chat/modals/group-to-circle/group-to-circle.component';

@Component({
  selector: 'app-chat-menu-more',
  templateUrl: './chat-menu-more.component.html',
  styleUrls: ['./chat-menu-more.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class ChatMenuMoreComponent {
  @Input() chat!: Chat;
  @Input() teamMembers: TeamMemberProfile[] = [];
  @Input() user?: ChatUser;
  @Input() chatName!: string;
  @Output() scrollToMessage = new EventEmitter<string>();
  iconAssets = environment.assetsIconsBaseUrl;
  processing = false;
  pinnedMessages: ChatMessage[] = [];
  ChatTabItems = ChatTabItems;

  constructor(
    private readonly chatService: ChatService,
    private readonly chatSocketService: ChatSocketService,
    private readonly dialog: MatDialog,
    private readonly messageDialogService: MessageDialogService,
    private readonly toastr: ToastrService
  ) {}

  get isCircle() {
    return this.chatService.isCircle(this.chat);
  }

  get isDM() {
    return this.chatService.isDM(this.chat);
  }

  get isGroupDM() {
    return this.chatService.isGroupDM(this.chat);
  }

  get isCircleGroup() {
    return this.isCircle || this.isGroupDM;
  }

  get leaveText() {
    if (this.isCircle) return 'Leave circle';
    return 'Leave Group';
  }

  onLeave() {
    const lock = this.chat.isPrivate
      ? '<img src="assets/icons/lock.png" />'
      : '';
    const message = `${lock}<strong>${
      this.isCircle ? this.chat.name : 'this Group'
    }</strong>`;
    const label = this.isCircle ? 'Circle' : 'Group';
    const body = this.chat.isPrivate
      ? `Exiting a private circle means you lose access to its messages. If you wish to return to the circle in the future, you must receive an invitation.`
      : `Are you sure you want to leave ${message}?`;

    this.messageDialogService
      .open({
        title: `Leaving ${message}?`,
        body,
        disableClose: true,
        type: MessageDialogTypes.Danger,
        actionText: { accept: `Leave ${label}`, decline: 'Cancel' },
      })
      .subscribe((response) => {
        if (response) this.leave();
      });
  }

  leave() {
    const payload: ChatPayload = {
      event: CHAT_EVENTS.LEAVE_CHAT,
      data: {
        jobProUserId: this.user?.jobProUserId,
        chatId: this.chat.id,
        name: this.chatName,
        username: this.teamMembers.map((d) => d.username).join(', '),
      },
    };
    this.processing = true;
    this.chatSocketService.emitEvent(payload);
    this.chatSocketService.fromEvent().subscribe((payload) => {
      if (payload.error && payload.event === CHAT_EVENTS.LEAVE_CHAT) {
        this.processing = false;
      }

      if (payload.event === CHAT_EVENTS.LEAVE_CHAT) {
        const message = this.isCircle ? 'circle' : 'group';
        this.toastr.info(`You have left the ${message}`);
        this.processing = false;
      }
    });
  }

  viewPinnedMessages() {
    this.dialog.open(PinnedMessagesComponent, {
      data: {
        teamMembers: this.teamMembers,
        activeChat: this.chat,
        // messageClicked: (messageId: string) =>
        //   this.scrollToMessage.emit(messageId),
      },
    });
  }

  showTools(tab: ChatTabItems) {
    const activeTab = tab;
    this.dialog.open(ChannelToolsComponent, {
      height: 'auto',
      width: '500px',
      data: {
        activeTab,
        chat: this.chat,
      },
    });
  }

  groupToCircle() {
    this.dialog.open(GroupToCircleComponent, {
      data: { chat: this.chat },
      disableClose: true,
      role: 'dialog',
      panelClass: ['zt-mat-dialog'],
    });
  }
}
