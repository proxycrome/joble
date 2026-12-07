import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { Store } from '@ngrx/store';
import { selectCurrentUser } from '@store/auth.store';
import { environment } from 'src/environments/environments';
import { UserModel } from '../models/user/user.model';
import { CookieService } from 'ngx-cookie-service';
import { CallEvents, CallStatus } from '../models/telephony/call.enums';
import { IncomingCallSession } from '../models/telephony';
import { UiStateService } from './ui-state.service';
import { RightMenu } from '../models/menu/menu.model';
import { BehaviorSubject, take } from 'rxjs';
import { PhoneHubSessionService } from './phone-hub-session.service';

@Injectable({
  providedIn: 'root',
})
export class PhoneHubService {
  public hubconnection!: signalR.HubConnection;
  public currentUser: UserModel | null | undefined;

  constructor(
    private store: Store,
    private cookie: CookieService,
    private ui: UiStateService,
    private sessionService: PhoneHubSessionService
  ) {
    this.store.select(selectCurrentUser).subscribe((user) => {
      this.currentUser = user;
      if (user) {
        this.buildConnection();
      }
    });
  }

  buildConnection() {
    if (this.hubconnection) return;
    this.hubconnection = new signalR.HubConnectionBuilder()
      .withUrl(environment.SIGNALR_BASE_URL + `/callHub`, {
        skipNegotiation: true,
        transport: 1,
        withCredentials: false,
        accessTokenFactory: () =>
          this.currentUser?.AccessToken ?? this.cookie.get('token'),
      })
      .withAutomaticReconnect({ nextRetryDelayInMilliseconds: () => 5000 })
      .build();

    this.startConnection();
  }

  async startConnection() {
    try {
      await this.hubconnection.start();
      this.associateUserConnection();
      this.listenForCall();
    } catch (error) {
      console.error('Error connecting to PhoneHub:', error);
    }
  }

  stopConnection() {
    this.hubconnection
      .stop()
      .then(() => console.log('Disconnected from PhoneHub'))
      .catch((err) => console.error('Error disconnecting from PhoneHub:', err));
  }

  listenForCall() {
    this.hubconnection.on(
      CallEvents.IncomingWebRTCCall,
      (session: IncomingCallSession) => {
        this.initIncomingCall(session);
      }
    );

    this.hubconnection.on(
      CallEvents.IncomingCall,
      (session: IncomingCallSession) => {
        this.initIncomingCall(session);
      }
    );
  }

  initIncomingCall(session: any) {
    this.sessionService.session.pipe(take(1)).subscribe((activeSession) => {
      if (activeSession) return;

      const RIGHTMENU = new RightMenu();
      const menu = RIGHTMENU.menuList[0];
      this.ui.setActiveMenu(menu);
      this.sessionService.startSession({
        meta: session,
        from: session.from,
        to: session.to,
        status: CallStatus.Ringing,
        callId: session.callId,
        direction: 'incoming',
      });
    });
  }

  associateUserConnection(): Promise<any> {
    return this.hubconnection.invoke(
      'AssociateUserConnection',
      this.currentUser?.Id
    );
  }

  async joinCallGroup(phoneNumberId: string): Promise<any> {
    if (this.hubconnection.state !== signalR.HubConnectionState.Connected) {
      await this.startConnection();
    }
    return this.hubconnection.invoke('JoinCallGroup', phoneNumberId);
  }
}
