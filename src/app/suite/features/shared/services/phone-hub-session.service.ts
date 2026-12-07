import { Injectable, Signal } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CallSession } from '../models/telephony';
import { UserModel } from '../models/user/user.model';
import { Store } from '@ngrx/store';
import { selectCurrentUser } from '@store/auth.store';
import { CallStatus } from '../models/telephony/call.enums';
import { HowlOptions } from 'howler';

const incomingTune: HowlOptions = {
  src: '/assets/sounds/relaxing-guitar-loop.mp3',
  html5: false,
  format: ['mp3', 'aac'],
  loop: true,
  autoplay: false,
};

const outgoingTune: HowlOptions = {
  src: '/assets/sounds/drop-sound-effect.mp3',
  html5: false,
  format: ['mp3', 'aac'],
  loop: true,
  autoplay: false,
};

@Injectable({
  providedIn: 'root',
})
export class PhoneHubSessionService {
  private session$ = new BehaviorSubject<CallSession | null>(null);
  private currentUser: Signal<UserModel | null | undefined>;
  private ringingTune: Howl | undefined;

  get session() {
    return this.session$.asObservable();
  }

  get hasActiveSession() {
    return !!this.session$.value;
  }

  constructor(private store: Store) {
    this.currentUser = this.store.selectSignal(selectCurrentUser);

    this.session$.subscribe((session) => {
      switch (session?.status) {
        case CallStatus.Answered:
          if (session.direction === 'incoming' && !session.isActiveDevice) {
            this.endSession();
          }
          break;
      }

      switch (session?.status) {
        case CallStatus.Ringing:
          this.stopRinging();
          switch (session.direction) {
            case 'incoming':
              this.ringingTune = new Howl(incomingTune);
              break;
            case 'outgoing':
              this.ringingTune = new Howl(outgoingTune);
              break;
          }
          if (this.ringingTune) this.ringingTune.play();
          break;
        default:
          this.stopRinging();
          break;
      }
    });
  }

  setSessionCallId(callId: string) {
    const session = this.session$.value;
    if (session) {
      this.session$.next({ ...session, callId });
    }
  }

  startSession(session: CallSession, force = false) {
    if (!force && this.session$.value) return;

    this.session$.next(session);
  }

  updateSession(callId: string, update: Partial<CallSession>) {
    const session = this.session$.value;
    if (session && session.callId === callId) {
      this.session$.next({ ...session, ...update });
    }
  }

  endSession() {
    setTimeout(() => {
      this.session$.next(null);
    });
  }

  stopRinging() {
    if (this.ringingTune) {
      this.ringingTune.pause();
      this.ringingTune.stop();
    }
  }
}
