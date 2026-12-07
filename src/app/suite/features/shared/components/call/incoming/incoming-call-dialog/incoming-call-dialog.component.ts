import {
  Component,
  Inject,
  OnDestroy,
  OnInit,
  ViewEncapsulation,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { DirectMessageCallComponent } from '../direct-message-call/direct-message-call.component';
import { CircleCallComponent } from '../circle-call/circle-call.component';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  CHAT_CALL_STATUS,
  CHAT_CALL_TYPE,
  CHAT_EVENTS,
  ChatCall,
  ChatPayload,
  ChatUser,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { Store } from '@ngrx/store';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';
import { TeamMemberModel } from '../../../../models/team/team-member.model';
import { selectTeamMemberById } from '@store/team-member.store';
import { Subject, takeUntil } from 'rxjs';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { CallService } from '../../services/call.service';

@Component({
  selector: 'app-incoming-call-dialog',
  standalone: true,
  imports: [CommonModule, CircleCallComponent, DirectMessageCallComponent],
  templateUrl: './incoming-call-dialog.component.html',
  styleUrls: ['./incoming-call-dialog.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class IncomingCallDialogComponent implements OnInit, OnDestroy {
  public CHAT_CALL_TYPE = CHAT_CALL_TYPE;
  public callData!: ChatCall;
  public user?: ChatUser;
  public profile?: TeamMemberModel;
  public isMinimised = false;
  private tune = new Howl({
    src: 'assets/sounds/Approved_Waiting.mp3',
    html5: false,
    format: ['mp3', 'aac'],
    mute: true,
  });

  private unsubscriber = new Subject<void>();
  private profileUnsubscriber = new Subject<void>();

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { callData: ChatCall },
    @Inject(MatDialogRef)
    private dialogRef: MatDialogRef<IncomingCallDialogComponent>,
    private readonly callService: CallService,
    private readonly chatSocketService: ChatSocketService,
    private readonly store: Store
  ) {}

  ngOnInit(): void {
    this.playSound();
    this.callData = this.data.callData;
    this.store
      .select(selectChatUser)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        this.user = user;

        if (user && !this.profile) {
          this.profileUnsubscriber.next();
          this.profileUnsubscriber.complete();
          this.profileUnsubscriber = new Subject<void>();

          this.store
            .select(selectTeamMemberById(user?.jobProUserId))
            .pipe(takeUntil(this.profileUnsubscriber))
            .subscribe((profile) => {
              this.profile = profile;
            });
        }
      });

    this.chatSocketService
      .fromEvent()
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((response) => {
        switch (response.event) {
          case CHAT_EVENTS.JOINED_CALL:
            this.answered();
            break;
          case CHAT_EVENTS.CALL_CANCELED:
            this.missedCall();
            break;
        }
      });

    this.callService.isMinimised$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((minimised) => {
        this.isMinimised = minimised;
      });

    this.callService.isMaximised$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((maximised) => {
        const dialog = document.querySelector('.incoming-call-dialog');
        if (dialog) {
          if (maximised) {
            dialog.classList.add('expanded');
          } else {
            dialog.classList.remove('expanded');
          }
        }
      });

    this.callService.isRejected$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe(() => {
        this.closeDialog();
      });

    this.dialogRef.updatePosition({ top: '170px' });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get isDM() {
    return this.callData.type === CHAT_CALL_TYPE.DM;
  }

  get isCircle() {
    return this.callData.type === CHAT_CALL_TYPE.CIRCLE;
  }

  get callType() {
    return this.callData.type;
  }

  get username() {
    return `${this.profile?.FirstName ?? ''} ${
      this.profile?.LastName ?? ''
    }`.trim();
  }

  playSound() {
    this.tune.play();
    this.tune.mute(false);
  }

  // TODO: move to chatSocketService
  accept() {
    this.callData.status = CHAT_CALL_STATUS.ACCEPTED;
    this.callData.name = this.username;
    const payload: ChatPayload = {
      event: CHAT_EVENTS.ANSWER_CALL,
      data: {
        ...this.callData,
        participants: [
          ...this.callData.participants.filter(
            (d) => d !== this.user?.jobProUserId
          ),
          this.user?.jobProUserId,
        ],
      },
    };
    this.chatSocketService.emitEvent(payload);
    this.chatSocketService.toggleReceiverModal(true, this.callData);
    this.closeDialog();
  }

  // TODO: move to chatSocketService
  reject() {
    const participants = this.callData.participants || [];
    if (participants.length === 1) {
      this.callData.status = CHAT_CALL_STATUS.DECLINED;
      this.callData.name = this.username;
      const payload: ChatPayload = {
        event: CHAT_EVENTS.DECLINE_CALL,
        data: this.callData,
      };
      this.chatSocketService.emitEvent(payload);
    }

    this.chatSocketService.toggleReceiverModal(false, null);
    this.closeDialog();
    if (this.callData.messageId) {
      const payload: ChatPayload = {
        data: {
          id: this.callData?.messageId,
          text: '',
          callStatus: CHAT_CALL_STATUS.DECLINED,
          isEdited: false,
        },
        event: CHAT_EVENTS.UPDATE_MESSAGE,
      };
      this.chatSocketService.emitEvent(payload);
    }
  }

  // TODO: move to chatSocketService
  missedCall() {
    // this.callData!.status = CHAT_CALL_STATUS.MISSED;
    // this.callData.name = this.username;
    // const payload: ChatPayload = {
    //   event: CHAT_EVENTS.MISSED_CALL,
    //   data: this.callData,
    // };
    // this.chatSocketService.emitEvent(payload);
    this.chatSocketService.toggleReceiverModal(false, null);
    this.closeDialog();
  }

  answered() {
    this.chatSocketService.toggleReceiverModal(false, null);
    this.closeDialog();
  }

  closeDialog() {
    this.tune.stop();
    this.dialogRef.close();
  }
}
