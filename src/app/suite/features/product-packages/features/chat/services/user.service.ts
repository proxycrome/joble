import {
  HttpClient,
  HttpErrorResponse,
  HttpParams,
} from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store';
import { Socket } from 'ngx-socket-io';
import { ToastrService } from 'ngx-toastr';

import { BehaviorSubject } from 'rxjs';
import { BaseUrlService } from 'src/app/suite/features/shared/services/base-url.service';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { environment } from 'src/environments/environments';
import { CHAT_EVENT, CHAT_EVENTS, ChatPayload } from '../model/interfaces';
import { ChatSocket } from 'src/app/suite/features/shared/sockets/chat.socket';

const api = environment.chatApi;
const route = 'user/';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  constructor(
    // @Inject(Socket) private socket: Socket,
    private socket: ChatSocket,
    private http: HttpClient,
    private store: Store,
    private toastr: ToastrService,
    private baseUrlService: BaseUrlService,
    private notifier: NotifierService
  ) {
    this.getTenantId();
  }

  inviteUsers(emails: string[], userTenantId: string) {
    this.notifier.updateLoading(true);
    const url = this.baseUrlService.getURL() + '/teamsheet/inviteexternalusers';
    const params = { tenantId: userTenantId };
    return this.http.post(url, emails, { params: params }).subscribe({
      next: (res) => {
        this.toastr.info('Invitation sent!');
        this.notifier.updateLoading(false);
      },
      error: (err: HttpErrorResponse) => {
        if (err.error.Message !== undefined) {
          this.toastr.error(err.error.Message);
        } else {
          this.toastr.error(err.error.ResponseMessage);
        }
        this.notifier.updateLoading(false);
      },
    });
  }

  addToChannel(userId: string, channelId: string) {
    this.socket.emit('add-user-to-channel', { userId, channelId });
    return this.socket.fromEvent<any>('user-added-to-channel');
  }

  addUsersToChannel(channelId: string, users: any[]) {
    try {
      const payload: ChatPayload = {
        event: CHAT_EVENTS.ADD_USERS_TO_CHAT,
        data: { roomId: channelId, users: users },
        error: null,
      };

      this.socket.emit(CHAT_EVENT, payload);
      return this.socket.fromEvent<ChatPayload>(CHAT_EVENT);
    } catch (error) {
      this.toastr.error('An error occurred while adding user to circle.');
      throw Error('An error occurred while adding user to circle');
    }
  }

  userSubject = new BehaviorSubject<any>({});
  userTenantId = new BehaviorSubject<string>('');
  jobProUserId = new BehaviorSubject<string>('');
  getUsers() {
    const user = this.userSubject.value;
    const params = new HttpParams();
    params.append('tenantId', user.tenantId);
    return this.http.get<any[]>(api + route + '?tenantId=' + user.tenantId);
  }
  requestConnection(data: any) {
    return this.socket.emit('connection-request', data);
  }
  getUserData(id: string) {
    return this.http.get<any>(api + route + id);
  }

  getTenantId() {
    this.store
      .select(AuthActions.selectCurrentUserCompany)
      .subscribe((userCom) => {
        this.userTenantId.next(userCom?.tenant.Id);
        this.jobProUserId.next(userCom?.UserId!);
      });
  }
  getLocalUser() {
    const user = JSON.parse(localStorage.getItem('chat-user')!);
    if (user) {
      this.userSubject.next(user);
    } else {
      this.store
        .select(AuthActions.selectCurrentUserCompany)
        .subscribe((userCom) => {
          let userData = userCom as any;
          if (userCom) {
            this.setUser(userCom, userData);
          }
        });
    }
  }

  setUser(userCom: any, userData: any) {
    const user = {
      user_id: userCom.user.Id,
      firstName: userCom.user.FirstName,
      lastName: userCom.user.LastName,
      email: userData['Email'],
      username: userCom.user.LastName + ' ' + userCom.user.FirstName,
      companyId: userCom.Id,
      subdomain: userCom.tenant.Subdomain,
      tenantId: userCom.TenantId,
      profilePictureUrl: userCom.tenant.LogoUrl,
      companyName: userCom.tenant.CompanyName,
    };

    const payload: ChatPayload = {
      event: CHAT_EVENTS.NEW_USER,
      data: user,
    };
    this.socket.emit(CHAT_EVENT, payload);
  }
}
