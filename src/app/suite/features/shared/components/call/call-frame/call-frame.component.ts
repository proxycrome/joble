import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  Renderer2,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { NgClass, NgIf } from '@angular/common';
import { environment } from 'src/environments/environments';
import {
  CallParticipant,
  CHAT_CALL_FORMAT,
  CHAT_CALL_STATUS,
  CHAT_CALL_TYPE,
  CHAT_EVENTS,
  ChatCall,
  ChatPayload,
  ChatUser,
} from '../../../../product-packages/features/chat/model/interfaces';
import { ChatSocketService } from '../../../../product-packages/features/chat/services/chat.socket.service';
import { MeetingService } from '../../../services/meeting.service';
import { ActivatedRoute } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CallService } from '../services/call.service';
import { Subject, take, takeUntil } from 'rxjs';
import { Howl } from 'howler';
// import isTauri, { isWeb } from 'src/environments/environments.app';
import { PreloadService } from '../../../services/preload.service';
import isElectron from 'is-electron';
import { Store } from '@ngrx/store';
import { selectAllTeamMembers } from '@store/team-member.store';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';

declare var RTCCallApiLibrary: any;
interface CallInfo {
  callInfo: any;
  peers: any[];
}

@Component({
  selector: 'app-call-frame',
  standalone: true,
  imports: [NgClass, NgIf, MatProgressSpinnerModule],
  templateUrl: './call-frame.component.html',
  styleUrls: ['./call-frame.component.scss'],
})
export class CallFrameComponent
  implements AfterViewInit, OnChanges, OnInit, OnDestroy
{
  @Input() autoJoin: boolean = false;
  @Input() maximized = false;
  @Input() fullScreen = false;
  @Input() width = 395;
  @Input() height = 320;
  @Output() loaded = new EventEmitter<HTMLIFrameElement | null>();
  @Output() callEnded = new EventEmitter<void>();
  @ViewChild('frameContainer', { static: false })
  frameContainer!: ElementRef<Element>;

  callData: ChatCall | null = null;
  meetingId!: string;
  options: any;
  api: any;
  isProcessing = true;
  isSwitchingWindow = false;
  isDetached = false;
  status = 'Calling';
  user!: ChatUser;
  unsubscriber = new Subject<void>();
  tune = new Howl({
    src: 'assets/sounds/Approved_Waiting.mp3',
    html5: false,
    format: ['mp3', 'aac'],
    loop: true,
  });
  frameId = 'rtc-call-iframe' as const;
  isCallEnded = false;
  ringingCountDown: any;
  participants: Record<string, any> = {};

  constructor(
    private chatSocketService: ChatSocketService,
    protected meetingService: MeetingService,
    protected activatedRoute: ActivatedRoute,
    protected callService: CallService,
    protected preloadService: PreloadService,
    private renderer: Renderer2,
    private store: Store
  ) {
    this.store.select(selectChatUser).subscribe((user) => {
      if (user) {
        this.user = user;
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {}

  ngOnInit(): void {
    this.user = this.chatSocketService.user;
    this.chatSocketService.callData$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((callData) => {
        this.callData = callData;
        this.play();
        if (
          callData &&
          (callData.status === CHAT_CALL_STATUS.INITIATE_CALL ||
            callData?.status === CHAT_CALL_STATUS.RINGING)
        ) {
          this.startRingingCountDown();
        }
      });

    this.chatSocketService
      .fromEvent()
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((response) => {
        if (response.error) return;

        switch (response.event) {
          case CHAT_EVENTS.DECLINE_CALL:
            this.tune.stop();
            break;
          case CHAT_EVENTS.INITIATE_CALL:
            break;
          case CHAT_EVENTS.ANSWER_CALL:
            this.callAnswered();
            break;
        }
      });

    this.callService.isSwitchingWindow$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((switching) => {
        console.log('[Switch Status]:: ', switching);
        this.isSwitchingWindow = switching;
      });

    this.callService.isDetached$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((detached) => {
        this.isDetached = detached;
        if (detached) {
          this.callService.openCallInNewWindow(this.callData, this.iframe);
        }
        // else {
        //   this.callService.closeCallWindow();
        // }
      });

    this.callService.restoreDetached$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe(() => {
        this.callService.closeCallWindow();
      });

    this.callService.attachIframe$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((iframe) => {
        if (
          iframe &&
          this.frameContainer &&
          this.frameContainer.nativeElement.children.length === 0
        ) {
          this.renderer.appendChild(this.frameContainer.nativeElement, iframe);
        }
      });

    this.callService.toggleCamera$.subscribe(() =>
      this.sendCommand('toggleCamera')
    );
    this.callService.toggleMic$.subscribe(() => this.sendCommand('toggleMic'));
    this.callService.toggleScreenShare$.subscribe(() =>
      this.sendCommand('toggleScreenShare')
    );
  }

  ngAfterViewInit(): void {
    this.setup();
  }

  ngOnDestroy(): void {
    if (!this.isCallEnded) {
      this.endCall();
    }
    this.tune.unload();
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get iframe(): HTMLIFrameElement | null {
    return document.querySelector(`#${this.frameId} iframe`);
  }

  async endCall() {
    if (this.isSwitchingWindow) return;
    if (!this.callData) return;

    const isLastPerson = await this.isLastPerson;
    if (!isLastPerson) {
      this.cleanUp();
      return;
    }
    const event =
      this.callData.status === CHAT_CALL_STATUS.RINGING
        ? CHAT_EVENTS.CALL_CANCELED
        : CHAT_EVENTS.END_CALL;

    this.callData!.status = CHAT_CALL_STATUS.ENDED;
    this.chatSocketService.emitEvent({
      data: { ...this.callData, status: CHAT_CALL_STATUS.ENDED },
      event,
    });
    this.cleanUp();
  }

  cleanUp() {
    this.chatSocketService.toggleReceiverModal(false, null);
    this.callEnded.emit();
    this.isCallEnded = true;
    this.callService.isDetached$.next(false);
    this.callService.isSwitchingWindow$.next(false);
    this.callService.callEnded$.next();
  }

  get canHide() {
    return !isElectron() && !this.isDetached;
  }

  play() {
    if (!this.callData) return;
    if (
      this.callData.status === CHAT_CALL_STATUS.INITIATE_CALL &&
      !this.tune.playing()
    ) {
      this.tune.play();
    }
  }

  async setup() {
    if (typeof RTCCallApiLibrary === 'undefined') {
      await this.preloadService.loader({
        isAppend: false,
        src: environment.RTC_LIBRARY,
        tag: 'script',
        target: 'head',
      });
    }

    const profile = this.chatSocketService.teamMembers.get(
      this.user.jobProUserId
    );

    this.options = {
      callId: this.callData?.callId,
      containerId: this.frameId,
      userConfig: {
        displayName: profile?.username,
        jobId: this.user.jobProUserId,
        profilePicuteUrl: profile?.profilePictureUrl,
        color: '#000000',
        backgroundColor: '#000000',
        textColor: '#ffffff',
      },
      interfaceConfig: {
        width: `${this.width}px`,
        height: `${this.height}px`,
        title: '',
        subtitle: '',
        muteCam: this.callData?.format === CHAT_CALL_FORMAT.AUDIO,
        muteMic: true,
        backgroundColor: '#000000',
        textColor: '#ffffff',
      },
    };

    this.api = new RTCCallApiLibrary.RTCCallApi(this.options);

    this.api.addEventListener('participantJoined', (participant: any) =>
      this.handleParticipantJoined(participant)
    );

    this.api.addEventListener('newPeer', (data: any) => {
      this.handleVideoConferenceJoined(data);
    });

    this.api.addEventListener('peerLeft', (participant: any) =>
      this.handlePeerLeft(participant)
    );

    this.api.addEventListener('leftCall', (participant: any) =>
      this.handleClose()
    );

    this.api.addEventListener('leaveCall', () => {
      this.leaveCall();
    });

    this.api.addEventListener('isRejoining', (data: any) => {});

    this.api.addEventListener('invite', (data: any) => {
      this.handleCallInvite(data);
    });

    // send commands
    this.api.sendCommand(RTCCallApiLibrary.RTC_CALL_COMMANDS.START_CALL, {
      someData: 'example',
    });
  }

  get isLastPerson(): Promise<boolean> {
    return this.getCallInfo()
      .then((data) => {
        const peerCount = data.peers.length;
        return peerCount === 0;
      })
      .catch((error) => {
        if (Array.isArray(error.peers)) {
          return error.peers.length <= 1;
        }
        return false;
      });
  }

  handleClose = async () => {
    this.endCall();
  };

  handlePeerLeft = async (participant: { id: string; name: string }) => {
    // let data = await this.getCallInfo();
    // const peerCount = data.peers.length;
    // const isLastPeer = peerCount <= 1;
    // // if (isLastPeer) {
    //   // this.callData!.status = CHAT_CALL_STATUS.ENDED;
    //   // const payload: ChatPayload = {
    //   //   event: CHAT_EVENTS.END_CALL,
    //   //   data: this.callData,
    //   // };
    //   // this.chatSocketService.emitEvent(payload);
    //   // this.emitClose.emit(true);
    //   this.endCall();
    // }
    console.log('Left, ', participant);
    if (participant.id === this.user.jobProUserId) {
      if (this.callData && this.callData.type === CHAT_CALL_TYPE.DM) {
        this.endCall();
      } else {
        this.chatSocketService.toggleReceiverModal(false, null);
      }
    }

    // sync participant
    if (participant && this.callData) {
      const participants = (this.callData?.participants || []).filter(
        (d) => d !== participant.id
      );
      const update = {
        ...this.callData,
        participants,
      };
      this.chatSocketService.callData$.next(update);
    }
    this.updateParticipants();
  };

  handleParticipantJoined = async (participant: CallParticipant) => {
    this.tune.stop();
    debugger;
  };

  handleVideoConferenceJoined = async (participant: CallParticipant) => {
    this.isProcessing = false;
    this.callService.isSwitchingWindow$.next(false);
    this.loaded.emit(this.iframe);

    let peerCount = await this.getPeerCount();
    if (this.callData && peerCount > 1) {
      this.chatSocketService.callData$.next({
        ...this.callData,
        status: CHAT_CALL_STATUS.IN_PROGRESS,
      });
    }
    if (participant.id !== this.user.jobProUserId) {
      this.callAnswered();
      this.participants[participant.id] = participant;
    }

    if (this.callData) {
      const participants = (await this.getPeers()).map((d) => d.id);
      // let participants = this.callData.participants || [];
      // participants = [
      //   ...participants.filter((d) => !this.participants[d]),
      //   ...Object.keys(this.participants),
      // ];
      this.chatSocketService.callData$.next({
        ...this.callData,
        participants,
      });
    }

    if (participant.id === this.callData?.callerJobProUserId) {
      this.store
        .select(selectAllTeamMembers)
        .pipe(take(1))
        .subscribe((members) => {
          const team = [];
          for (const member of members) {
            team.push({
              id: member.Id,
              name: `${member.FirstName} ${member.LastName}`,
              designation: member.Designation,
              profilePicture: member.ProfilePictureUrl,
            });
          }

          this.sendCommand(
            RTCCallApiLibrary.RTC_CALL_COMMANDS.SEND_TEAM_MEMBERS,
            team
          );
        });
    }
    this.updateParticipants();
  };

  handleMuteStatus = (audio: any) => {
    this.isProcessing = false;
  };

  handleVideoStatus = (video: any) => {};

  getCallInfo(): Promise<CallInfo> {
    return this.api.sendCommand('getCallInfo');
  }

  leaveCall() {
    if (this.callData) {
      this.callData!.status = CHAT_CALL_STATUS.ENDED;
      this.chatSocketService.emitEvent({
        data: { ...this.callData, status: CHAT_CALL_STATUS.ENDED },
        event: CHAT_EVENTS.END_CALL,
      });
    }
    this.chatSocketService.toggleReceiverModal(false, null);
    this.callEnded.emit();
    this.isCallEnded = true;
    this.callService.isDetached$.next(false);
    this.callService.isSwitchingWindow$.next(false);
  }

  async getPeers(): Promise<CallParticipant[]> {
    let allPeers = [];
    try {
      let { peers } = await this.getCallInfo();
      allPeers = peers;
    } catch (error: any) {
      if ('peers' in error) {
        allPeers = error.peers;
      }
    }
    return allPeers;
  }

  async getPeerCount() {
    let count = 0;
    try {
      let data = await this.getCallInfo();
      count = data.peers.length;
    } catch (error: any) {
      if ('peers' in error) {
        count = error.peers.length;
      }
      console.log(error);
    }
    return count;
  }

  missedCall() {
    if (!this.callData) return;
    this.callData.status = CHAT_CALL_STATUS.ENDED;
    const payload: ChatPayload = {
      event: CHAT_EVENTS.CALL_CANCELED,
      data: this.callData,
    };
    this.chatSocketService.emitEvent(payload);
    this.chatSocketService.toggleReceiverModal(false, null);
  }

  startRingingCountDown() {
    if (this.ringingCountDown) return;
    this.ringingCountDown = setTimeout(() => {
      this.missedCall();
      this.ringingCountDown = null;
    }, 60000);
  }

  stopRingingCountDown() {
    if (this.ringingCountDown) {
      clearTimeout(this.ringingCountDown);
    }
  }

  sendCommand(command: string, payload: any = {}) {
    if (!this.api) return;
    this.api.sendCommand(command, payload);
  }

  callAnswered() {
    this.tune.stop();
    this.stopRingingCountDown();
  }

  updateParticipants() {
    this.getPeers()
      .then((peers) => this.callService.participants$.next(peers))
      .catch(() => null);
  }

  handleCallInvite({ id }: { id: string }) {
    if (this.callData) {
      const payload: ChatPayload = {
        event: CHAT_EVENTS.INVITE_USER_TO_CALL,
        data: {
          jobProUserId: id,
          callData: this.callData,
        },
      };
      this.chatSocketService.emitEvent(payload);
    }
  }
}
