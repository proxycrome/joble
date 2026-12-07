import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  ChatPayload,
  CHAT_EVENTS,
  ChatMessage,
  Chat,
  ChatUser,
} from '../../model/interfaces';
import { ChatSocketService } from '../../services/chat.socket.service';
import { ChatFormatService } from 'src/app/suite/features/shared/services/chat-format.service';
import { Store } from '@ngrx/store';
import * as ChatMessageStore from '@store/chat-message/chat-message.selector';
import { Subject, takeUntil } from 'rxjs';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { selectTeamMembersInChat } from '@store/team-member.store';
import { ChatService } from 'src/app/suite/features/shared/services/chat.service';

@Component({
  selector: 'app-pinned-messages',
  templateUrl: './pinned-messages.component.html',
  styleUrls: ['./pinned-messages.component.scss'],
})
export class PinnedMessagesComponent implements OnInit, OnDestroy {
  pinnedMessages: any = [];
  userInitials: string = '';
  showInitials: boolean = false;
  activeChannel: any;
  teamMembers: TeamMemberProfile[] = [];
  user!: ChatUser;
  unsubscriber = new Subject<void>();

  constructor(
    private readonly chatService: ChatService,
    private chatSocketService: ChatSocketService,
    private chatFormatService: ChatFormatService,
    @Inject(MAT_DIALOG_DATA)
    public data: {
      messages: ChatMessage[];
      teamMembers: TeamMemberProfile[];
      activeChat: Chat;
      // messageClicked: (messageId: string) => void;
    },
    public dialogRef: MatDialogRef<PinnedMessagesComponent>, // private channelService: ChannelService
    public store: Store
  ) {
    // this.pinnedMessages = this.data.messages;
    this.activeChannel = this.data.activeChat;
  }

  ngOnInit(): void {
    const users = this.chatService.normalizeUsers(
      this.data.activeChat.users ?? []
    );
    this.user = this.chatSocketService.user;

    this.store
      .select(ChatMessageStore.selectPinnedMessages(this.data.activeChat.id!))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((messages) => {
        this.pinnedMessages = messages;
      });

    this.store
      .select(selectTeamMembersInChat(users, []))
      .subscribe((members) => {
        this.teamMembers = members;
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  onProfileIageError() {
    this.showInitials = true;
  }

  onMessageClicked(messageId: string) {
    // this.data.messageClicked(messageId);
    // this.dialogRef.close();
    const messageToScrollTo = document.querySelector(
      `[data-message-id="${messageId}"]`
    );
    if (messageToScrollTo) {
      messageToScrollTo.scrollIntoView({ behavior: 'smooth' });
    }
  }

  unpinMessage(messageId: string, chatId: string) {
    // this.channelService.unPinMessage(messageId, this.activeChannel);
    const payload: ChatPayload = {
      event: CHAT_EVENTS.PIN_UNPIN_MESSAGE,
      data: { messageId, isPinned: false, userId: this.user.id, chatId },
    };
    this.chatSocketService.emitEvent(payload);
    this.dialogRef.close();
  }

  getInitials(username: string): string {
    const nameSplit = username.split(' ');
    const first = nameSplit[0].substring(0, 1);
    const last = nameSplit[1].substring(0, 1);
    return `${first}${last}`.toUpperCase();
  }

  get subtitleText() {
    const count = this.pinnedMessages.length;
    const label = `Message${count > 1 ? 's' : ''}`;
    return `${count} Pinned ${label}`;
  }

  getProfile(id: string) {
    return this.teamMembers.find((d) => d.id === id) ?? {};
  }

  getText(message: ChatMessage) {
    return this.chatFormatService.getMessageText(message);
  }
}
