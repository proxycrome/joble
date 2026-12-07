import { Component, OnDestroy, OnInit, Signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectCurrentUser } from '@store/auth.store';
import { error } from 'highcharts';
import { ToastrService } from 'ngx-toastr';
import { finalize, Subject, take, takeUntil } from 'rxjs';
import { IconDefinitions } from 'src/app/suite/features/shared/components/svg-icon/models';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { PhoneHubSessionService } from 'src/app/suite/features/shared/services/phone-hub-session.service';
import { PhoneNumberService } from 'src/app/suite/features/shared/services/phone-number.service';
import { TwilioService } from 'src/app/suite/features/shared/services/twilio.service';

@Component({
  selector: 'app-call-actions',
  templateUrl: './call-actions.component.html',
  styleUrls: ['./call-actions.component.scss'],
})
export class CallActionsComponent implements OnInit, OnDestroy {
  public isLocalAudioMuted = false;
  public isRemoteAudioMuted = false;

  public get micIcon(): IconDefinitions {
    return this.isLocalAudioMuted ? 'microphone-slash' : 'microphone';
  }

  public get speakerIcon(): IconDefinitions {
    return this.isRemoteAudioMuted ? 'speaker-slash' : 'speaker';
  }
  public currentUser: Signal<UserModel | null | undefined>;
  public processing = false;
  private unsubscribe$ = new Subject<void>();

  constructor(
    private readonly phoneNumberService: PhoneNumberService,
    private readonly sessionService: PhoneHubSessionService,
    private readonly store: Store,
    private readonly toast: ToastrService,
    private readonly twilioService: TwilioService
  ) {
    this.currentUser = this.store.selectSignal(selectCurrentUser);
  }

  ngOnInit(): void {
    this.twilioService.isLocalAudioMuted
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((muted) => {
        this.isLocalAudioMuted = muted;
      });

    this.twilioService.isRemoteAudioMuted
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((muted) => {
        this.isRemoteAudioMuted = muted;
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  hangUp() {
    if (this.processing) return;
    this.sessionService.session.pipe(take(1)).subscribe((session) => {
      if (session) {
        this.processing = true;
        this.phoneNumberService
          .endCall({
            CallSid: session.callId!,
            Reason: 'end',
            Subdomain: this.currentUser()?.userCompany.tenant.Subdomain,
            UserId: this.currentUser()?.Id!,
          })
          .pipe(
            finalize(() => {
              this.processing = false;
              this.twilioService.hangUp();
              this.sessionService.endSession();
            })
          )
          .subscribe({
            next: () => {},
            error: (err) => {
              this.toast.error(httpErrorMessage(err));
            },
          });
      }
    });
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
}
