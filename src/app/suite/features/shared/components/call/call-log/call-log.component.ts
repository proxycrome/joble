import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { CommonModule, DatePipe, TitleCasePipe } from '@angular/common';
import {
  Chat,
  CHAT_CALL_FORMAT,
  CHAT_CALL_STATUS,
  CHAT_CALL_TYPE,
  CHAT_TYPE,
  ChatCall,
  ChatMessage,
  ChatUser,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import { selectChatById } from '@store/chat/chat.selector';
import { SharedPipeModule } from '../../../pipes/shared-pipe.module';
import { selectTeamMembersInChat } from '@store/team-member.store';
import { TeamMemberProfile } from '../../../models/chat/chat-team-members.model';
import { TimeFromNowPipe } from '../../../pipes/time-from-now.pipe';
import { ChatService } from '../../../services/chat.service';

@Component({
  selector: 'app-call-log',
  standalone: true,
  imports: [CommonModule, SharedPipeModule, TimeFromNowPipe],
  templateUrl: './call-log.component.html',
  styleUrls: ['./call-log.component.scss'],
})
export class CallLogComponent implements OnInit, OnDestroy {
  @Input() message!: ChatMessage;
  chat?: Chat;
  teamMembers: TeamMemberProfile[] = [];
  user: ChatUser | null = null;
  unsubscriber = new Subject<void>();
  userUnsubscriber = new Subject<void>();

  constructor(
    private chatSocketService: ChatSocketService,
    private chatService: ChatService,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.store
      .select(selectChatById(this.message.chatId))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((chat) => {
        this.chat = chat;
      });

    this.chatSocketService.userSubject$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        this.user = user;
      });

    const chatId = this.message.chatId ?? '';
    this.store
      .select(selectChatById(chatId))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((chat) => {
        const users = this.chatService.normalizeUsers(chat?.users ?? []);
        const user = this.user;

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
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
    this.userUnsubscriber.next();
    this.userUnsubscriber.complete();
  }

  // get sender() {
  //   return this.message.sender;
  // }

  get callStatus() {
    return this.message.callStatus ?? '';
  }

  get isCallEnded() {
    return this.callStatus === 'Ended';
  }

  get isCallInProgress() {
    return this.callStatus === 'In-Progress';
  }

  get isMissedCall() {
    const status = this.callStatus.toLowerCase();
    return status === 'cancelled' || status === 'declined';
  }

  get durationInSeconds() {
    return Math.abs((this.message.callDuration ?? 0) / 1000);
  }

  // get teamMembers() {
  //   return this.chatSocketService.getTeamMembersInChat(
  //     this.chat?.id,
  //     this.chat?.users
  //   );
  // }

  get chatName() {
    if (this.chat?.chatType === CHAT_TYPE.CIRCLE) {
      return `${this.chat.name} Circle`;
    }
    return this.teamMembers.map((d) => d.username).join(', ');
  }

  get callLabel() {
    return this.message.callType === 'video' ? 'video' : 'voice';
  }

  get title() {
    const titlecase = new TitleCasePipe();
    const label = titlecase.transform(this.callLabel);
    if (this.isCallInProgress) {
      return `Click to join call`;
    } else if (this.isMissedCall) {
      return 'Missed call';
    }
    return `${label} call ended`;
  }

  get subtitle() {
    if (this.isCallInProgress) {
      return `Your ${this.callLabel} call is happening now`;
    }
    return `Your ${this.callLabel} call lasted`;
  }

  get date() {
    return this.message.createdAt;
  }

  get icon() {
    const prefix = this.isMissedCall ? 'missed-' : '';
    return `${prefix}${this.message.callType ?? ''}`.trim().toLowerCase();
  }

  joinCall() {
    if (!this.isCallInProgress) return;
    const name = this.chatName;
    const callerName =
      this.chatSocketService.teamMembers.get(this.message.senderJobProUserId!)
        ?.username ?? 'Private';
    const isCircle = this.chat?.chatType === CHAT_TYPE.CIRCLE;
    const callerSocket =
      this.user && this.message.senderJobProUserId === this.user.jobProUserId
        ? this.chatSocketService.socketID
        : '';

    const callData: ChatCall = {
      meetingId: this.message.chatId,
      title: name,
      type: CHAT_CALL_TYPE.GROUP,
      format: (this.message.callType as any) ?? CHAT_CALL_FORMAT.AUDIO,
      callerId: this.message.sender.id!,
      callerSocket,
      callerName: isCircle ? name : callerName,
      name,
      callId: this.message.callId,
      participants: [
        ...(this.user?.jobProUserId ? [this.user?.jobProUserId] : []),
      ],
    };
    this.chatSocketService.toggleReceiverModal(true, callData);
  }
}
