import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ChatSocketService } from '../../services/chat.socket.service';
import {
  CHAT_CALL_STATUS,
  CHAT_TYPE,
  CHAT_EVENTS,
  ChatCall,
  ChatPayload,
  Chat,
} from '../../model/interfaces';
import { Store } from '@ngrx/store';
import { selectChatById } from '../../../../../../../store-core/store/chat/chat.selector';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { CommonModule } from '@angular/common';
import { CallService } from 'src/app/suite/features/shared/components/call/services/call.service';
import { AvatarModule } from 'src/app/suite/features/shared/components/avatar/avatar.module';
import { selectTeamMembersInChat } from '@store/team-member.store';
import { ChatService } from 'src/app/suite/features/shared/services/chat.service';

@Component({
  selector: 'app-incoming-call-dialog',
  standalone: true,
  imports: [CommonModule, AvatarModule],
  templateUrl: './incoming-call-dialog.component.html',
  styleUrls: ['./incoming-call-dialog.component.scss'],
})
export class IncomingCallDialogComponent implements OnInit, OnDestroy {
  callData!: ChatCall;
  username!: string;
  chatType = CHAT_TYPE;
  jobProUserIds$: BehaviorSubject<string[]> = new BehaviorSubject<string[]>([]);
  chat: Chat | undefined;
  tune = new Howl({
    src: 'assets/sounds/Approved_Waiting.mp3',
    html5: false,
    format: ['mp3', 'aac'],
    mute: true,
  });
  user: any;
  unsubscriber = new Subject<void>();
  userUnsubscriber = new Subject<void>();
  teamMembers: TeamMemberProfile[] = [];

  constructor(
    @Inject(MAT_DIALOG_DATA)
    public data: { callData: ChatCall; username: string },
    @Inject(MatDialogRef)
    private dialogRef: MatDialogRef<IncomingCallDialogComponent>,
    public chatSocketService: ChatSocketService,
    private callService: CallService,
    private store: Store,
    private chatService: ChatService
  ) {}

  ngOnInit() {
    this.callData = this.data.callData;
    this.username = this.data.username;
    this.tune.play();
    this.tune.mute(false);
    // setTimeout(() => {
    //   this.closeDialog();
    //   if (this.callData!.status == CHAT_CALL_STATUS.RINGING) {
    //     this.missedCall();
    //   }
    // }, 30000);

    this.store
      .select(selectChatById(this.callData.meetingId))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((chat) => {
        this.jobProUserIds$ = new BehaviorSubject(chat?.jobProUserIds!);
        this.chat = chat;

        const users = this.chatService.normalizeUsers(chat?.users ?? []);
        this.teamMembers = this.chatSocketService.getTeamMembersInChat(
          chat?.id,
          users
        ).members;
      });

    const chatId = this.callData.meetingId ?? '';
    this.store
      .select(selectChatById(chatId))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((chat) => {
        const users = this.chatService.normalizeUsers(chat?.users ?? []);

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

    this.chatSocketService.onInit().subscribe((init) => {
      if (init) {
        this.chatSocketService
          .fromEvent()
          .pipe(takeUntil(this.unsubscriber))
          .subscribe((response) => {
            switch (response.event) {
              case CHAT_EVENTS.JOINED_CALL:
                this.closeDialog();
                break;
              case CHAT_EVENTS.CALL_CANCELED:
                this.missedCall();
                this.closeDialog();
                break;
            }
          });
      }
    });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
    this.userUnsubscriber.next();
    this.userUnsubscriber.complete();
  }

  get title() {
    return this.callData.callerId === this.user?.id
      ? this.callData.title
      : this.callData.callerName;
  }

  accept() {
    this.callData!.status = CHAT_CALL_STATUS.ACCEPTED;
    this.callData!.name = this.username;
    const payload: ChatPayload = {
      event: CHAT_EVENTS.ANSWER_CALL,
      data: this.callData,
    };
    this.chatSocketService.emitEvent(payload);
    this.chatSocketService.toggleReceiverModal(true, this.callData);
    this.closeDialog();
  }

  reject() {
    this.callData!.status = CHAT_CALL_STATUS.DECLINED;
    this.callData!.name = this.username;
    const payload: ChatPayload = {
      event: CHAT_EVENTS.DECLINE_CALL,
      data: this.callData,
    };
    this.chatSocketService.emitEvent(payload);
    this.closeDialog();
    this.chatSocketService.toggleReceiverModal(false, this.callData);
  }

  missedCall() {
    this.callData!.status = CHAT_CALL_STATUS.MISSED;
    const payload: ChatPayload = {
      event: CHAT_EVENTS.MISSED_CALL,
      data: this.callData,
    };
    this.chatSocketService.emitEvent(payload);
  }

  closeDialog() {
    this.tune.stop();
    this.dialogRef.close();
  }
}
