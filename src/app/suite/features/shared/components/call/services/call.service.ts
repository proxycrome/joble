import { TitleCasePipe } from '@angular/common';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import {
  CallParticipant,
  CHAT_CALL_FORMAT,
  CHAT_CALL_STATUS,
  CHAT_CALL_TYPE,
  CHAT_EVENTS,
  ChatCall,
  ChatPayload,
  ChatUser,
  InitiateDMCall,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { environment } from 'src/environments/environments';

@Injectable({
  providedIn: 'root',
})
export class CallService {
  public readonly isSwitchingWindow$ = new Subject<boolean>();
  public readonly isDetached$ = new Subject<boolean>();
  public readonly attachIframe$ = new Subject<HTMLIFrameElement | null>();
  public readonly restoreDetached$ = new Subject<void>();
  public readonly isMaximised$ = new Subject<boolean>();
  public readonly isMinimised$ = new BehaviorSubject<boolean>(false);
  public readonly isRejected$ = new Subject<void>();
  public readonly toggleMic$ = new Subject<void>();
  public readonly toggleCamera$ = new Subject<void>();
  public readonly toggleScreenShare$ = new Subject<void>();
  public readonly initiateCall$ = new BehaviorSubject<InitiateDMCall | null>(
    null
  );
  public participants$ = new BehaviorSubject<CallParticipant[]>([]);
  public readonly callEnded$ = new Subject<void>();

  private detachedWindow: Window | null = null;
  private onDetachIFrame = () => {
    const detached = !!this.detachedWindow;
    if (detached) {
      this.loadedFrame = this.detachedWindow?.document.querySelector('iframe');
    }
    this.isDetached$.next(detached);
  };
  private onBeforeUnLoadDetachedWindow = () => {
    console.log('Closing...');
    let iframe = this.loadedFrame;
    if (this.detachedWindow) {
      iframe = this.detachedWindow?.document.querySelector('iframe');
      this.detachedWindow?.opener.focus();
    }

    this.loadedFrame = null;
    this.isSwitchingWindow$.next(true);
    this.isDetached$.next(false);
    this.attachIframe$.next(iframe!);
    this.closeCallWindow();
  };
  private onBeforeUnloadMainWindow = () => {
    this.closeCallWindow();
  };
  private user!: ChatUser | null;
  private loadedFrame?: HTMLIFrameElement | null = null;

  constructor(private chatSocketService: ChatSocketService) {
    this.chatSocketService.userSubject$.subscribe((user) => {
      this.user = user;
    });

    this.chatSocketService.callData$.subscribe((callData) => {
      if (!callData) {
        // reset
        this.isMinimised$.next(false);
        this.isMaximised$.next(false);
        this.isDetached$.next(false);
        this.participants$.next([]);
      }
    });
  }

  public getTitle(callData: ChatCall): string {
    const titlecase = new TitleCasePipe();
    let text = '';
    if (callData.format === CHAT_CALL_FORMAT.AUDIO) text = 'audio';
    if (callData.format === CHAT_CALL_FORMAT.VIDEO) text = 'video';
    const username =
      callData.callerId === this.user?.id
        ? callData.title
        : callData.callerName;
    return titlecase.transform(`${text} call with ${username}`);
  }

  openCallInNewWindow(
    callData?: ChatCall | null,
    iframe?: HTMLIFrameElement | null
  ) {
    if (this.detachedWindow) return;
    if (!callData) return;
    if (!iframe) return;

    const width = 300;
    const height = 280;
    const left = window.outerWidth / 2 + window.screenX - width / 2;
    const top = window.outerHeight / 2 + window.screenY - height / 2;
    this.detachedWindow = window.open(
      '',
      '_blank',
      `titlebar=0,fullscreen=0,toolbar=0,menubar=0,scrollbars=0,resizable=1,location=0,width=${width},height=${height},left=${left},top=${top}`
    );

    if (!this.detachedWindow) return;

    const title = this.getTitle(callData);
    this.detachedWindow.onload = () => {
      let context = new AudioContext();
    };
    this.detachedWindow.moveTo(left, top);
    this.detachedWindow.focus();
    this.detachedWindow.document.write(
      `<html><head><title>${title} - ${environment.appName}</title><style> * {box-sizing: border-box; padding: 0; margin: 0;} body {background: #001c33; height: 100vh; width: 100vw; overflow: hidden;} iframe { width: 100vw !important; height: 100vh !important;}</style></head><body></body><script>const audio=new window.opener.Audio("assets/sounds/notify.wav"); audio.play()</script></html>`
    );
    this.isSwitchingWindow$.next(true);
    this.detachedWindow.document.body.appendChild(iframe);
    iframe.removeEventListener('load', this.onDetachIFrame);
    iframe.addEventListener('load', this.onDetachIFrame);
    this.detachedWindow.onbeforeunload = this.onBeforeUnLoadDetachedWindow;
    this.detachedWindow.opener.onbeforeunload = this.onBeforeUnloadMainWindow;
    this.detachedWindow.document.onvisibilitychange = () => {
      if (!this.detachedWindow?.document.visibilityState) {
        this.onBeforeUnLoadDetachedWindow();
      }
    };
  }

  closeCallWindow() {
    if (this.detachedWindow && !this.detachedWindow.closed) {
      this.detachedWindow.close();
    }
    this.detachedWindow = null;
  }

  startCall(
    chatId: string,
    type: CHAT_CALL_TYPE,
    participants: string[],
    title?: string
  ) {
    if (this.chatSocketService.hasOnGoingCall) return;

    title = title ?? 'Private';
    const profile = this.chatSocketService.userProfile;
    const name = profile?.username ?? 'Private Call';
    const callData: ChatCall = {
      callerSocket: this.chatSocketService.socketID,
      callerId: this.user?.id!,
      callerJobProUserId: this.chatSocketService.user.jobProUserId,
      callId: Math.random().toString(32).replace('.', ''),
      callerName: name,
      format: CHAT_CALL_FORMAT.VIDEO,
      type,
      meetingId: chatId,
      title,
      name,
      profilePictureUrl: profile?.profilePictureUrl!,
      status: CHAT_CALL_STATUS.INITIATE_CALL,
      participants,
    };

    const payload: ChatPayload = {
      event: CHAT_EVENTS.INITIATE_CALL,
      data: callData,
    };

    this.chatSocketService.emitEvent(payload);
    this.chatSocketService.toggleReceiverModal(true, callData);
  }
}
