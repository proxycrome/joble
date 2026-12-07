import { Component, EventEmitter, OnInit, Output, Signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectCurrentUser } from '@store/auth.store';
import { CookieService } from 'ngx-cookie-service';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { CallSession } from 'src/app/suite/features/shared/models/telephony';
import {
  CallEvents,
  CallStatus,
} from 'src/app/suite/features/shared/models/telephony/call.enums';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { PhoneHubSessionService } from 'src/app/suite/features/shared/services/phone-hub-session.service';
import { PhoneHubService } from 'src/app/suite/features/shared/services/phone-hub.service';
import { TwilioService } from 'src/app/suite/features/shared/services/twilio.service';
import { WebrtcService } from 'src/app/suite/features/shared/services/webrtc.service';

@Component({
  selector: 'app-outgoing-call',
  templateUrl: './outgoing-call.component.html',
  styleUrls: ['./outgoing-call.component.scss'],
})
export class OutgoingCallComponent implements OnInit {
  public status?: CallStatus;
  public currentUser: Signal<UserModel | null | undefined>;
  public errorMessage: string | null = null;
  public duration = '00:00';
  public durationInterval: any;
  public CallStatus = CallStatus;
  public session: CallSession | null = null;

  constructor(
    private readonly cookieService: CookieService,
    private readonly phoneHubService: PhoneHubService,
    private readonly store: Store,
    private readonly webRTCService: WebrtcService,
    private readonly twilioService: TwilioService,
    private readonly sessionService: PhoneHubSessionService
  ) {
    this.currentUser = this.store.selectSignal(selectCurrentUser);
  }

  ngOnInit(): void {
    this.sessionService.session.subscribe((session) => {
      this.session = session;
      this.status = this.session?.status;
      switch (session?.status) {
        case CallStatus.Busy:
        case CallStatus.Cancelled:
        case CallStatus.Completed:
        case CallStatus.Failed:
        case CallStatus.NoAnswer:
          setTimeout(() => {
            this.endCall();
          }, 2000);
          break;
        case CallStatus.InProgress:
          break;
      }
    });

    this.phoneHubService.hubconnection.on(CallEvents.CallSessionCreated, () => {
      if (this.session) {
        this.phoneHubService.joinCallGroup(this.session.from);
      }
    });

    if (!this.session || !this.session.callId) {
      this.initiateCall();
    }
  }

  endCall() {
    this.twilioService.hangUp();
    this.sessionService.endSession();
  }

  initiateCall() {
    if (!this.session) return;

    this.status = CallStatus.Initiated;
    this.webRTCService
      .makeCall({
        EnableAI: true,
        FromNumberId: this.session.from,
        ToNumber: this.session.to,
        UserDisplayName: this.session.to,
        EnableRecording: false,
        MaxParticipants: 2,
        UserId: this.currentUser()?.Id!,
        Subdomain: this.cookieService.get('subdomain'),
      })
      .subscribe({
        next: async (response) => {
          const session = response.Data;
          this.sessionService.setSessionCallId(session.CallId);
          await this.twilioService.initDevice(session.WebRTCAccessToken);
        },
        error: (err) => {
          console.error('Error initiating call:', err);
          this.status = CallStatus.Cancelled;
          this.errorMessage = httpErrorMessage(err);
          setTimeout(() => this.endCall(), 2000);
        },
      });
  }
}
