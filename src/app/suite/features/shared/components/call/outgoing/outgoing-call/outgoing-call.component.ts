import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  CHAT_CALL_STATUS,
  CHAT_CALL_TYPE,
  CHAT_EVENTS,
  ChatCall,
  ChatPayload,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { AvatarModule } from '../../../avatar/avatar.module';
import { Store } from '@ngrx/store';
import {
  selectTeamMemberById,
  selectTeamMembersInChat,
} from '@store/team-member.store';
import { selectChatById } from '@store/chat/chat.selector';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import { Observable, Subject, take, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environments';
import { CallService } from '../../services/call.service';
import { selectMessageById } from '@store/chat-message/chat-message.selector';
import { ChatService } from '../../../../services/chat.service';

@Component({
  selector: 'app-outgoing-call',
  standalone: true,
  imports: [CommonModule, AvatarModule],
  templateUrl: './outgoing-call.component.html',
  styleUrls: ['./outgoing-call.component.scss'],
})
export class OutgoingCallComponent implements OnInit, OnDestroy {
  @Input() callData: ChatCall | null = null;
  @Input() status$!: Observable<CHAT_CALL_STATUS>;
  avatarSize = 70;
  avatarMidSize = 100;
  isDeclined = false;
  iconAssets = environment.assetsIconsBaseUrl;
  members: TeamMemberProfile[] = [];
  closeTimeout: any;
  unsubscriber = new Subject<void>();
  memberUnsubscriber = new Subject<void>();

  constructor(
    private callService: CallService,
    private chatService: ChatService,
    private chatSocketService: ChatSocketService,
    private readonly store: Store
  ) {}

  ngOnInit(): void {
    this.chatSocketService.callData$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((callData) => {
        if (callData) this.callData = callData;
      });

    this.status$.pipe(takeUntil(this.unsubscriber)).subscribe((status) => {
      console.log(status);
    });

    this.chatSocketService
      .fromEvent()
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((response) => {
        if (response.error) return;

        switch (response.event) {
          case CHAT_EVENTS.DECLINE_CALL:
            if (this.isDM) {
              this.isDeclined = true;
              this.initCloseTimeout();
            }
            break;
        }
      });

    this.store
      .select(selectChatById(this.callData?.meetingId ?? ''))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((chat) => {
        if (chat) {
          const users = this.chatService.normalizeUsers(chat?.users ?? []);
          const user = this.chatSocketService.user;

          this.memberUnsubscriber.next();
          this.memberUnsubscriber.complete();
          this.memberUnsubscriber = new Subject<void>();
          this.store
            .select(
              selectTeamMembersInChat(
                users,
                this.chatService.excludeCurrentUser(users)
              )
            )
            .pipe(takeUntil(this.memberUnsubscriber))
            .subscribe((members) => {
              this.members = members;
            });
        }
      });

    this.callService.isMaximised$.subscribe((maximised) => {
      if (maximised) {
        this.avatarMidSize = 170;
        this.avatarSize = 100;
      } else {
        this.avatarMidSize = 100;
        this.avatarSize = 70;
      }
    });
  }

  ngOnDestroy(): void {
    this.memberUnsubscriber.next();
    this.memberUnsubscriber.complete();
    this.unsubscriber.next();
    this.unsubscriber.complete();
    if (this.closeTimeout) {
      clearTimeout(this.closeTimeout);
    }
  }

  get isCircle() {
    return this.callData?.type === CHAT_CALL_TYPE.CIRCLE;
  }

  get isDM() {
    return this.callData?.type === CHAT_CALL_TYPE.DM;
  }

  get isGroup() {
    return this.callData?.type === CHAT_CALL_TYPE.GROUP;
  }

  get title() {
    return this.members.length > 1 || this.isCircle
      ? 'people'
      : this.members.at(0)?.username ?? 'someone';
  }

  get receiverName() {
    if (this.isCircle) return this.callData?.title ?? 'Circle';
    return this.members.map((d) => d.username).join(', ');
  }

  get receiverDesignation() {
    if (this.members.length > 1) return '';
    return this.members.at(0)?.designation ?? '';
  }

  get isRinging() {
    return (
      this.callData?.status === CHAT_CALL_STATUS.RINGING ||
      this.callData?.status === CHAT_CALL_STATUS.INITIATE_CALL
    );
  }

  hangUp() {
    if (this.isRinging) {
      this.missedCall();
      return;
    }
    this.chatSocketService.emitEvent({
      data: { ...this.callData, status: CHAT_CALL_STATUS.ENDED },
      event: CHAT_EVENTS.END_CALL,
    });
    this.chatSocketService.toggleReceiverModal(false, null);
  }

  close() {
    this.chatSocketService.toggleReceiverModal(false, null);
  }

  initCloseTimeout() {
    this.closeTimeout = setTimeout(() => {
      this.close();
      this.closeTimeout = null;
    }, 2000);
  }

  missedCall() {
    this.callData!.status = CHAT_CALL_STATUS.ENDED;
    const payload: ChatPayload = {
      event: CHAT_EVENTS.CALL_CANCELED,
      data: this.callData,
    };
    this.chatSocketService.emitEvent(payload);
    this.chatSocketService.toggleReceiverModal(false, null);
  }
}
