import {
  Component,
  HostListener,
  OnInit,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { CallService } from '../../services/call.service';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import {
  CHAT_CALL_STATUS,
  CHAT_CALL_TYPE,
  CHAT_EVENTS,
  ChatCall,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { CallFrameComponent } from '../../call-frame/call-frame.component';
import { environment } from 'src/environments/environments';
import { OutgoingCallComponent } from '../outgoing-call/outgoing-call.component';
import { PreloadService } from '../../../../services/preload.service';
import * as AuthActions from '@store/auth.store';
import { Store } from '@ngrx/store';
import { UserModel } from '../../../../models/user/user.model';

@Component({
  selector: 'app-ongoing-call-dialog',
  standalone: true,
  imports: [
    CommonModule,
    DragDropModule,
    CallFrameComponent,
    OutgoingCallComponent,
  ],
  templateUrl: './ongoing-call-dialog.component.html',
  styleUrls: ['./ongoing-call-dialog.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class OngoingCallDialogComponent implements OnInit {
  public callData: ChatCall | null = null;
  public dragPosition = { x: 0, y: 0 };
  width = 280;
  height = 230;
  public avatarSize = 70;
  private activeCallStatus = new BehaviorSubject(CHAT_CALL_STATUS.IN_ACTIVE);
  public activeCallStatus$ = this.activeCallStatus.asObservable();
  public CHAT_CALL_STATUS = CHAT_CALL_STATUS;
  public hasOnGoingCall = false;
  public isDetached = false;
  public isMaximised = false;
  public isMinimised = false;
  public isIFrameLoaded = false;
  public iconAssets = environment.assetsIconsBaseUrl;
  public participants: string[] = [];
  private unsubscriber = new Subject<void>();

  constructor(
    private chatSocketService: ChatSocketService,
    private callService: CallService,
    private preloadService: PreloadService,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.chatSocketService.showReceiverCallModal
      .pipe(takeUntil(this.unsubscriber))
      .subscribe({
        next: (hasOnGoingCall) => {
          this.hasOnGoingCall = hasOnGoingCall;

          if (!hasOnGoingCall) {
            this.callService.isDetached$.next(false);
            this.callService.closeCallWindow();
            this.isIFrameLoaded = false;
          }
        },
      });

    this.chatSocketService.callData$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe({
        next: (callData) => {
          this.callData = callData;
          if (callData) {
            this.activeCallStatus.next(
              callData.status ?? this.activeCallStatus.value
            );
            this.participants = this.callData?.participants || [];
          } else {
            this.participants = [];
          }
        },
      });

    this.callService.isDetached$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((detached) => {
        this.isDetached = detached;
      });

    this.callService.isMinimised$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((minimised) => {
        this.isMinimised = minimised;
      });

    this.callService.isMaximised$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((maximised) => {
        this.isMaximised = maximised;
      });

    this.chatSocketService.init.subscribe((initilised) => {
      if (initilised) {
        this.callListener();
      }
    });

    this.preloadRTCLibrary();
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  @HostListener('window:pagehide', ['$event']) onClose($event: any) {
    this.cleanUp();
  }

  get title() {
    return `Call in progress`;
  }

  get isRinging() {
    return this.callData?.status === CHAT_CALL_STATUS.RINGING;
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

  onPopUp() {
    if (!this.isIFrameLoaded) return;
    this.callService.isDetached$.next(true);
  }

  onMaximise() {
    this.setMaximize(!this.isMaximised);
  }

  setMaximize(maximised = false) {
    this.isMaximised = maximised;
    this.avatarSize = this.isMaximised ? 150 : 70;
    this.callService.isMaximised$.next(this.isMaximised);
    this.dragPosition = { x: 0, y: 0 };
  }

  onMinimise() {
    this.callService.isMinimised$.next(true);
  }

  onFrameLoaded(iframe: HTMLIFrameElement | null) {
    this.isIFrameLoaded = !!iframe;
  }

  cleanUp() {
    console.log('Call:: cleanup process');
    if (this.callData) {
      this.chatSocketService.emitEvent({
        data: { ...this.callData, status: CHAT_CALL_STATUS.ENDED },
        event: CHAT_EVENTS.END_CALL,
      });
      this.chatSocketService.toggleReceiverModal(false, null);
    }
  }

  ringingCountDown() {}

  preloadRTCLibrary() {
    this.preloadService.loader({
      isAppend: false,
      src: environment.RTC_LIBRARY,
      tag: 'script',
      target: 'head',
    });
  }

  endCall() {
    this.chatSocketService.toggleReceiverModal(false, null);
  }

  callListener() {
    this.chatSocketService
      .fromEvent()
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((response) => {
        if (response.error) return;

        switch (response.event) {
          case CHAT_EVENTS.DECLINE_CALL:
            if (this.isDM) {
              this.activeCallStatus.next(CHAT_CALL_STATUS.DECLINED);
            }
            break;
          case CHAT_EVENTS.CALL_RINGING:
            const participants = response.data.participants || [];
            if (participants.length > 1) {
              this.activeCallStatus.next(CHAT_CALL_STATUS.IN_PROGRESS);
            } else {
              this.activeCallStatus.next(CHAT_CALL_STATUS.RINGING);
            }
            break;
          case CHAT_EVENTS.JOINED_CALL:
          case CHAT_EVENTS.ANSWER_CALL:
            this.activeCallStatus.next(CHAT_CALL_STATUS.ACCEPTED);
            break;
          case CHAT_EVENTS.CALL_CANCELED:
          case CHAT_EVENTS.END_CALL:
            this.activeCallStatus.next(CHAT_CALL_STATUS.ENDED);
            this.endCall();
            break;
        }
      });
  }
}
