import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import {
  Chat,
  CHAT_EVENTS,
  ChatMessage,
  ChatPayload,
  ChatUser,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { Subject, takeUntil } from 'rxjs';
import { NgIf, TitleCasePipe } from '@angular/common';

@Component({
  selector: 'app-pinned-message-log',
  templateUrl: './pinned-message-log.component.html',
  styleUrls: ['./pinned-message-log.component.scss'],
  standalone: true,
  imports: [NgIf, TitleCasePipe],
})
export class PinnedMessageLogComponent implements OnInit, OnDestroy {
  @Input() message!: ChatMessage;
  @Input() chat!: Chat;
  teamMembers = new Map<string, TeamMemberProfile>();
  unsubscriber = new Subject<void>();
  user: ChatUser | null = null;

  constructor(private chatSocketService: ChatSocketService) {}

  ngOnInit(): void {
    this.chatSocketService.teamMembers$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members) => {
        if (members) this.teamMembers = members;
      });

    this.chatSocketService.userSubject$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => (this.user = user));
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get pinnedByName() {
    const user = (this.chat?.users ?? []).find(
      (d) => d.id === this.message.pinnedBy
    );
    if (!user || !this.user) return '';
    if (user.jobProUserId === this.user.jobProUserId) return 'You';
    const pinnedBy = this.teamMembers.get(user.jobProUserId) ?? {
      username: '',
    };
    return pinnedBy.username;
  }

  unpinMessage(messageId: string, chatId: string) {
    const payload: ChatPayload = {
      event: CHAT_EVENTS.PIN_UNPIN_MESSAGE,
      data: {
        messageId,
        isPinned: false,
        userId: this.user?.id,
        chatId,
      },
    };
    this.chatSocketService.emitEvent(payload);
  }
}
