import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from 'src/environments/environments';
import { AvatarModule } from '../../avatar/avatar.module';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { BehaviorSubject, Observable, Subject, take, takeUntil } from 'rxjs';
import {
  CallParticipant,
  Chat,
  CHAT_CALL_STATUS,
  CHAT_CALL_TYPE,
  CHAT_EVENTS,
  ChatCall,
  ChatPayload,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { CallService } from '../services/call.service';
import { Store } from '@ngrx/store';
import {
  selectTeamMemberById,
  selectTeamMembersInChat,
} from '@store/team-member.store';
import { TeamMemberModel } from '../../../models/team/team-member.model';
import { TeamMemberProfile } from '../../../models/chat/chat-team-members.model';
import { selectChatById } from '@store/chat/chat.selector';

@Component({
  selector: 'app-call-minimised',
  standalone: true,
  imports: [CommonModule, AvatarModule],
  templateUrl: './call-minimised.component.html',
  styleUrls: ['./call-minimised.component.scss'],
})
export class CallMinimisedComponent implements OnInit, OnDestroy {
  public callData: ChatCall | null = null;
  public iconAssets = environment.assetsIconsBaseUrl;
  public isDetached = false;
  public isMinimised = false;
  public caller$?: Observable<TeamMemberModel | undefined>;
  public chat$?: Observable<Chat | undefined>;
  public teamMembers$?: Observable<TeamMemberProfile[]>;
  private readonly unsubscriber = new Subject<void>();

  constructor(
    private readonly callService: CallService,
    private readonly chatSocketService: ChatSocketService,
    private readonly store: Store
  ) {}

  ngOnInit(): void {
    this.chatSocketService.callData$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((callData) => {
        this.callData = callData;

        if (callData) {
          this.caller$ = this.store.select(
            selectTeamMemberById(this.callData!.callerJobProUserId ?? '')
          );
          this.store
            .select(selectChatById(callData.meetingId))
            .pipe(take(1))
            .subscribe((chat) => {
              if (chat) this.teamMembers$ = this.getTeamMembers(chat);
            });
        }
      });

    this.callService.isMinimised$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((minimised) => {
        this.isMinimised = minimised;
      });

    this.callService.isDetached$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((detached) => {
        this.isDetached = detached;
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  getCallerProfile(caller: TeamMemberModel) {
    return {
      username: `${caller?.FirstName ?? ''} ${caller?.LastName}`,
      profilePictureUrl: caller?.ProfilePictureUrl,
    };
  }

  restore() {
    this.callService.isMinimised$.next(false);
  }

  hangUp() {
    if (!this.callData) return;

    const participants = this.callService.participants$.value;
    if (this.callData.type !== CHAT_CALL_TYPE.DM && participants.length > 1) {
      this.chatSocketService.toggleReceiverModal(false, null);
    }
    let status = CHAT_CALL_STATUS.DECLINED;
    let event = CHAT_EVENTS.DECLINE_CALL;

    if (
      this.callData.status !== CHAT_CALL_STATUS.RINGING &&
      this.callData.status !== CHAT_CALL_STATUS.INITIATE_CALL
    ) {
      status = CHAT_CALL_STATUS.ENDED;
      event = CHAT_EVENTS.END_CALL;
    }

    const payload: ChatPayload = {
      event,
      data: {
        ...this.callData,
        status,
      },
    };
    this.chatSocketService.emitEvent(payload);
    this.chatSocketService.toggleReceiverModal(false, null);
    this.callService.isRejected$.next();
  }

  getTeamMembers(chat: Chat) {
    const user = this.chatSocketService.user;
    return this.store.select(
      selectTeamMembersInChat(chat?.users ?? [], [user])
    );
  }

  toggleMic() {
    this.callService.toggleMic$.next();
  }
}
