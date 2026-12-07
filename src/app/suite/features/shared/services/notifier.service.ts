import { Injectable, Signal } from '@angular/core';
import { map, Observable, Subject } from 'rxjs';
import { BehaviorSubject } from 'rxjs/internal/BehaviorSubject';
import { BaseUrlService } from './base-url.service';
import { HttpClient } from '@angular/common/http';
import * as notificationActions from '@store/notification';
import * as signalR from '@microsoft/signalr';
import { NotificationModel } from '../models/others/notification.model';
import { Store } from '@ngrx/store';
import { PhoneHubSessionService } from './phone-hub-session.service';
import { CallEvents } from '../models/telephony/call.enums';
import { CallStatusUpdate } from '../models/telephony';
import { UserModel } from '../models/user/user.model';
import { logoutUser, selectCurrentUser } from '@store/auth.store';
import { CookieService } from 'ngx-cookie-service';
import { NotificationHubEvent } from '../models/notification-hub/notification-hub.enums';
import moment from 'moment';

interface NotificationApiResponse {
  Data: NotificationModel[];
  DevResponseMessage: any;
  ErrorCode: any;
  ResponseCode: any;
  ResponseMessage: any;
  user: any;
}
@Injectable({
  providedIn: 'root',
})
export class NotifierService {
  loading = new BehaviorSubject<boolean>(false);
  $isLoading = this.loading.asObservable();

  API_BASE_URL = 'api';
  hubconnection!: signalR.HubConnection;

  private notificationSubject = new Subject<NotificationModel[]>();
  notificationUpdated$: Observable<NotificationModel[]> =
    this.notificationSubject.asObservable();
  private currentUser: UserModel | null | undefined;

  constructor(
    private http: HttpClient,
    private $base: BaseUrlService,
    private store$: Store,
    private phoneHubSessionService: PhoneHubSessionService,
    private cookie: CookieService
  ) {
    this.API_BASE_URL = this.$base.getURL();

    this.store$.select(selectCurrentUser).subscribe((user) => {
      this.currentUser = user;
      if (user) {
        this.buildConnection();
      }
    });
  }

  buildConnection() {
    this.hubconnection = new signalR.HubConnectionBuilder()
      .withUrl(this.$base.SIGNALR_BASE_URL + `/notificationHub`, {
        skipNegotiation: true,
        transport: 1,
        withCredentials: false,
        accessTokenFactory: () => {
          return this.currentUser?.AccessToken ?? this.cookie.get('token');
        },
      }) // Replace with your SignalR hub URL
      .withAutomaticReconnect({ nextRetryDelayInMilliseconds: () => 5000 })
      .build();

    this.hubconnection
      .start()
      .then(() => {
        this.associateUserConnection();
      })
      .catch((err) => console.error('Error connecting to SignalR hub:', err));

    this.hubconnection.on('RecieveNotification', () => {
      this.store$.dispatch(notificationActions.loadNotifications());
    });

    this.hubconnection.on(
      NotificationHubEvent.CallStatusUpdate,
      (data: CallStatusUpdate) => {
        this.phoneHubSessionService.updateSession(data.callId, data);
      }
    );

    this.hubconnection.on(
      NotificationHubEvent.UserRoleUpdated,
      (userId: string) => {
        if (userId === this.currentUser?.Id) {
          // Logout
          this.store$.dispatch(logoutUser());
        }
      }
    );

    this.hubconnection.on(
      NotificationHubEvent.UserDeleted,
      (userId: string) => {
        if (userId === this.currentUser?.Id) {
          // Logout
          this.store$.dispatch(logoutUser());
        }
      }
    );

    this.hubconnection.onreconnecting((err) =>
      console.warn('Reconnecting...', err)
    );
    this.hubconnection.onreconnected((connId) =>
      console.log('Reconnected', connId)
    );
    this.hubconnection.onclose((err) => {
      console.error('Connection closed. Attempting to reconnect...');
      setTimeout(() => this.hubconnection.start().catch(console.error), 5000);
    });
  }

  // async orderFoodItem() {
  //   console.log("ordering");
  //   await this.hubconnection.invoke('RecieveNotification');
  // }

  // async updateFoodItem(orderId: number, state: NotificationModel) {
  //   await this.hubconnection.invoke('RecieveNotification', orderId, state);
  // }

  // startConnection = () => {
  //   this.hubconnection = new signalR.HubConnectionBuilder()
  //     .withUrl(this.API_BASE_URL + `/notificationHub`, {
  //       transport: signalR.HttpTransportType.WebSockets
  //     })
  //     .build();

  //   this.hubconnection.start()
  //     .then((hub: any) => {
  //       console.log(hub, 'success');
  //       this.askServerListener()
  //       this.askServer()
  //     }).catch((err: any) => {
  //       console.log(err, 'error');
  //     })
  // }

  // askServer() {
  //   this.hubconnection?.invoke("askServer", "hey")
  //     .then((hub: any) => {
  //       console.log(hub, 'success')
  //     })
  //     .catch(err => console.log(err))
  // }

  // askServerListener() {
  //   this.hubconnection?.on("askServerResponse", (someText) => {
  //     console.log(someText, 'test');
  //   })
  // }

  updateLoading(width: any) {
    this.loading.next(width);
  }

  getNotifications(): Observable<NotificationModel[]> {
    return this.http
      .get<NotificationApiResponse>(
        this.API_BASE_URL + '/Notification/get-notification'
      )
      .pipe(
        map((response) => {
          if (response && Array.isArray(response.Data)) {
            return response.Data;
          } else {
            console.warn('Unexpected API response format:', response);
            return [];
          }
        })
      );
  }

  markNofications(notificationid: string): Observable<any> {
    return this.http.put(
      this.API_BASE_URL + `/notification/mark-as-read/${notificationid}`,
      {}
    );
  }

  markAllNofications(): Observable<any> {
    return this.http.put(
      this.API_BASE_URL + `/notification/mark-all-as-read`,
      {}
    );
  }

  loadMoreNotifications() {}

  associateUserConnection(): Promise<any> {
    return this.hubconnection.invoke(
      'AssociateUserConnection',
      this.currentUser?.Id
    );
  }
}
