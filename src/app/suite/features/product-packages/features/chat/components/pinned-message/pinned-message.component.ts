import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import {
  CHAT_EVENTS,
  ChatMessage,
  ChatPayload,
  ChatUser,
} from '../../model/interfaces';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { Subject, takeUntil } from 'rxjs';
import { ChatFormatService } from 'src/app/suite/features/shared/services/chat-format.service';
import { ChatSocketService } from '../../services/chat.socket.service';
import { ColorUtil } from 'src/app/utils/color.util';

@Component({
  selector: 'app-pinned-message',
  templateUrl: './pinned-message.component.html',
  styleUrls: ['./pinned-message.component.scss'],
})
export class PinnedMessageComponent implements OnInit, OnDestroy {
  @Input() message!: ChatMessage;

  teamMembers = new Map<string, TeamMemberProfile>();
  unsubscriber = new Subject<void>();
  user!: ChatUser;

  constructor(
    private chatFormatService: ChatFormatService,
    private chatSocketService: ChatSocketService
  ) {}

  ngOnInit(): void {
    this.chatSocketService.userSubject$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        if (user) this.user = user;
      });

    this.chatSocketService.teamMembers$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members) => {
        if (members) {
          this.teamMembers = members;
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  // get sender() {
  //   return this.message.sender;
  // }

  get senderProfile() {
    return this.teamMembers.get(this.message.senderJobProUserId!);
  }

  get senderFullName() {
    const name = this.senderProfile?.username ?? '';
    return this.isCurrentUser ? 'You' : name;
  }

  get senderName() {
    const name = this.senderFullName;
    return `${name.substring(0, 10)}${name.length > 10 ? '...' : ''}`;
  }

  get senderProfilePic() {
    return this.senderProfile?.profilePictureUrl ?? '';
  }

  get senderCardColor() {
    return this.isCurrentUser ? '#cce8ff' : '#f8f8f8';
  }

  get isCurrentUser() {
    return this.message.senderJobProUserId === this.user.jobProUserId;
  }

  get files() {
    return this.message.files ?? [];
  }

  get color() {
    return ColorUtil.getMatchColor(this.senderCardColor);
  }

  get text() {
    return this.chatFormatService.getMessageText(this.message);
  }

  unpinMessage() {
    const payload: ChatPayload = {
      event: CHAT_EVENTS.PIN_UNPIN_MESSAGE,
      data: {
        messageId: this.message.id,
        isPinned: false,
        userId: this.user.id,
        chatId: this.message.chatId,
      },
    };
    this.chatSocketService.emitEvent(payload);
  }
}
