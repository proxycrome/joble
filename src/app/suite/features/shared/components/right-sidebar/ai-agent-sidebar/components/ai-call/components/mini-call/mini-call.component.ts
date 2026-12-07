import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { IconDefinitions } from 'src/app/suite/features/shared/components/svg-icon/models';
import { CallSession } from 'src/app/suite/features/shared/models/telephony';
import { PhoneHubSessionService } from 'src/app/suite/features/shared/services/phone-hub-session.service';
import { TwilioService } from 'src/app/suite/features/shared/services/twilio.service';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';

@Component({
  selector: 'app-mini-call',
  templateUrl: './mini-call.component.html',
  styleUrls: ['./mini-call.component.scss'],
})
export class MiniCallComponent implements OnInit, OnDestroy {
  public isMinimised = true;
  public isLocalAudioMuted = false;
  public session: CallSession | null = null;

  public get micIcon(): IconDefinitions {
    return this.isLocalAudioMuted ? 'microphone-slash' : 'microphone';
  }

  private unsubscribe$ = new Subject<void>();

  constructor(
    private readonly sessionService: PhoneHubSessionService,
    private readonly twilioService: TwilioService,
    private readonly ui: UiStateService
  ) {}

  ngOnInit(): void {
    this.sessionService.session
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((session) => {
        this.session = session;
      });

    this.ui.isAiCallMinimised$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((isMinimised) => {
        this.isMinimised = isMinimised;
      });

    this.twilioService.isLocalAudioMuted
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((muted) => {
        this.isLocalAudioMuted = muted;
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  hangUp() {
    this.twilioService.hangUp();
    this.sessionService.endSession();
  }

  toggleMute() {
    if (this.isLocalAudioMuted) {
      this.twilioService.unmuteCall();
      return;
    }
    this.twilioService.muteCall();
  }

  toggleRemoteAudio() {
    this.twilioService.toggleRemoteAudio();
  }

  restore() {
    this.ui.restoreAiCall();
  }
}
