import { Component, OnDestroy, OnInit, Signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectAvatar } from '@store/ai-avatar.store';
import { selectCurrentUser } from '@store/auth.store';
import { Subject, takeUntil } from 'rxjs';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { AvatarCharacterModel } from 'src/app/suite/features/shared/models/ai-models/avatar-character';
import { CallSession } from 'src/app/suite/features/shared/models/telephony';
import {
  CallStatus,
  Platform,
} from 'src/app/suite/features/shared/models/telephony/call.enums';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { PhoneHubSessionService } from 'src/app/suite/features/shared/services/phone-hub-session.service';
import { PhoneNumberService } from 'src/app/suite/features/shared/services/phone-number.service';
import { TwilioService } from 'src/app/suite/features/shared/services/twilio.service';

@Component({
  selector: 'app-incoming-call',
  templateUrl: './incoming-call.component.html',
  styleUrls: ['./incoming-call.component.scss'],
})
export class IncomingCallComponent implements OnInit, OnDestroy {
  public session: CallSession | null = null;
  public currentUser: Signal<UserModel | null | undefined>;
  public aiProfile: Signal<AvatarCharacterModel | null>;
  public CallStatus = CallStatus;
  public processing = false;
  public errorMessage: string | null = null;
  public unsubscribe$ = new Subject<void>();

  constructor(
    private readonly store: Store,
    private readonly phoneNumberService: PhoneNumberService,
    private readonly twilioService: TwilioService,
    private readonly sessionService: PhoneHubSessionService
  ) {
    this.currentUser = this.store.selectSignal(selectCurrentUser);
    this.aiProfile = this.store.selectSignal(selectAvatar);
  }

  ngOnInit(): void {
    this.sessionService.session
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((session) => {
        this.session = session;
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }

  accept() {
    if (this.processing) return;
    const session = this.session;
    const user = this.currentUser();

    if (!session || !user) return;
    this.processing = true;
    this.sessionService.stopRinging();
    this.sessionService.updateSession(session.callId!, {
      isActiveDevice: true,
    });
    this.phoneNumberService
      .acceptCall({
        CallId: session.callId!,
        UserId: user.Id,
        UserName: `${user.userProfile.FirstName} ${user.userProfile.LastName}`,
        Platform: Platform.WEB,
      })
      .subscribe({
        next: async (response) => {
          await this.twilioService.initDevice(response.Data.AccessToken);
        },
        error: (err) => {
          console.log('Accept failed:', err);
          this.hangUp();
          this.errorMessage = httpErrorMessage(err);
        },
      });
  }

  reject() {
    this.sessionService.endSession();
    this.twilioService.reject();
  }

  hangUp() {
    this.twilioService.hangUp();
    this.sessionService.endSession();
  }
}
