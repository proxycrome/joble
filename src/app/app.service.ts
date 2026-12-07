import { DOCUMENT } from '@angular/common';
import { ChangeDetectorRef, Inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {
  Router,
  ActivatedRoute,
  RouteConfigLoadStart,
  RouteConfigLoadEnd,
  NavigationEnd,
} from '@angular/router';
import { Store } from '@ngrx/store';
import { ToastrService } from 'ngx-toastr';
import { TourService } from 'ngx-ui-tour-core';
import {
  Subject,
  BehaviorSubject,
  Subscription,
  takeUntil,
  filter,
} from 'rxjs';
import { ChatSocketService } from './suite/features/product-packages/features/chat/services/chat.socket.service';
// import { IChannel } from './suite/features/product-packages/features/job-chat/model/channel';
// import { ChatCall } from './suite/features/product-packages/features/job-chat/model/chat-call';
// import { MESSAGE_EVENT } from './suite/features/product-packages/features/job-chat/model/event_payload';
// import { ChannelService } from './suite/features/product-packages/features/job-chat/services/channel.service';
import { AuthService } from './suite/features/shared/services/auth.service';
import { BaseUrlService } from './suite/features/shared/services/base-url.service';
import { NotifierService } from './suite/features/shared/services/notifier.service';
import { UiStateService } from './suite/features/shared/services/ui-state.service';

import * as AuthActions from '@store/auth.store';
import * as UserActions from '@store/user.store';
// import { UserService } from './suite/features/product-packages/features/job-chat/services/user.service';
import { CookieService } from 'ngx-cookie-service';
import { Update } from '@ngrx/entity';
import { UserModel } from './suite/features/shared/models/user/user.model';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';
import { ChatCall } from './suite/features/product-packages/features/chat/model/interfaces';
import { HttpClient } from '@angular/common/http';
@Injectable({
  providedIn: 'root',
})
export class AppService {
  title = 'Joble';
  private unsubscribe: Subject<void> = new Subject();
  subdomain = new BehaviorSubject<string>('');
  $subdomain = this.subdomain.asObservable();

  loginStatus = new BehaviorSubject<boolean>(false);
  $isLoggedIn = this.loginStatus.asObservable();

  loading: boolean = false;
  loaderSubscription!: Subscription;

  tenantUser: any = null;
  isInitialized = false;
  currentUser: any = null;

  autoJoin = false;
  // public showCall: boolean = false;
  callData!: ChatCall;
  user!: any;
  isBooking: boolean = false;
  private API_BASE_URL = 'api';

  constructor(
    @Inject(DOCUMENT) private document: Document,
    private store$: Store,
    private toastr: ToastrService,
    // private url$: BaseUrlService,
    private router: Router,
    // private activatedRoute: ActivatedRoute,
    // private auth$: AuthService,
    private $base: BaseUrlService,
    // private tour$: TourService,
    // private dialog: MatDialog,
    // private channelService: ChannelService,
    // private cookie$: CookieService,
    // private userService: UserService,
    private chatSocketService: ChatSocketService, // private socketService: SocketService
    private http: HttpClient
  ) {
    // this.socketService.connect()
    // this.socketService.fromEvent('connection').subscribe(con => {
    //   console.log('socket connect!!', con)
    // })

    this.checkUserData();

    this.store$.select(selectChatUser).subscribe((user) => {
      this.user = user;
    });

    this.getNewMessages();
    this.requestChannels();
    this.requestConnections();
    this.API_BASE_URL = this.$base.getURL();
    // this.chatSocketService.requestUserData();
  }

  checkUserData() {
    this.tenantUser = localStorage.getItem('tenantUser');
    if (this.tenantUser) localStorage.removeItem('tenantUser');
    // if (this.tenantUser) this.resoulveUser();

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((el: any) => {
        if (el.url)
          el.url.includes('booking') || el.url.includes('replies')
            ? (this.isBooking = true)
            : (this.isBooking = false);
        if (this.isBooking) {
          this.isInitialized = true;
          this.isBooking = true;
          localStorage.setItem('loggedin', 'true');
          // this.loginStatus.next(true);
        } else {
          if (!this.isInitialized) {
            this.isInitialized = true;
          }
          setTimeout(() => {
            let tenantUser = localStorage.getItem('currentUser');
            if (!this.isBooking) {
              if (tenantUser) {
              }
              console.log('i got here');

              // this.checkLoginStatus();
            }
          }, 1000);
        }
      });
  }

  checkLoginStatus() {
    if (localStorage.getItem('loggedin')) this.loginStatus.next(true);

    this.$isLoggedIn.subscribe((status: boolean) => {
      if (!status) {
        this.toastr.error(
          'Error fetching user data, please re-login',
          'Login Error'
        );
        setTimeout(() => {
          this.document.location.href = `${this.$base.getLogoutUrl()}/auth/get-started?app=joble`;
        }, 1000);
      }
    });
  }

  resoulveUser() {
    // Persisting User across domains
    this.tenantUser = localStorage.getItem('tenantUser');
    this.currentUser = localStorage.getItem('currentUser');

    if (this.tenantUser) {
      localStorage.removeItem('currentUser');
      this.loginStatus.next(true);
      localStorage.setItem('loggedin', 'true');
      let tenantObj = JSON.parse(this.tenantUser);
      if (!tenantObj) return;
      let subdomain = tenantObj?.userCompany?.tenant?.Subdomain;
      localStorage.setItem('subdomain', subdomain);
      this.store$.dispatch(AuthActions.loginSuccess({ user: tenantObj }));
      localStorage.removeItem('tenantUser');
      // } else {
      //   let hasUser = localStorage.getItem("currentUser");
      // Logout if user is not found
      // if (!hasUser) this.store$.dispatch(AuthActions.logoutUser())
    }
    if (!this.currentUser && !this.tenantUser) {
      this.loginStatus.next(false);
    }
  }

  fetchDialogs() {
    // this.channelService.fetchDialogs().subscribe((e) => {
    //   this.channelService.setMessageAlertCount(e.length);
    // });
  }
  channelcalled = 0;
  connectioncalled = 0;
  requestChannels() {
    // this.channelService.eventResponse().subscribe({
    //   next: (res: { event: MESSAGE_EVENT; data: IChannel[] }) => {
    //     this.channelcalled += 1;
    //     if (res.event == MESSAGE_EVENT.REQUEST_CHANNELS) {
    //       if (this.channelcalled > 1) {
    //         return;
    //       } else {
    //         res.data.forEach((e: IChannel) => {
    //           console.log(e);
    //           this.channelService.setMessageAlertCount(e.unRead ?? 0);
    //         });
    //       }
    //     }
    //   },
    // });
  }
  requestConnections() {
    // this.channelService.eventResponse().subscribe({
    //   next: (res: { event: MESSAGE_EVENT; data: any[] }) => {
    //     this.connectioncalled += 1;
    //     if (res.event == MESSAGE_EVENT.REQUEST_CONNECTIONS) {
    //       if (this.connectioncalled > 1) {
    //         return;
    //       } else {
    //         res.data.forEach((e: any) => {
    //           this.channelService.setMessageAlertCount(e.unRead ?? 0);
    //         });
    //       }
    //     }
    //   },
    // });
  }

  getAllUnreadMessages() {
    // this.channelService
    //   .getAllUnReadMessages(this.user.id, this.subdomain.value)
    //   .subscribe({
    //     next: (res: { event: MESSAGE_EVENT; data: any }) => {
    //       if (res.event == MESSAGE_EVENT.GET_ALL_UNREAD_MESSAGES) {
    //         console.log('getAllUnReadMessages', res.data);
    //       }
    //     },
    //   });
  }

  getNewMessages() {
    //   this.channelService
    //     .getNewMessage()
    //     .subscribe(
    //       (message: { event: MESSAGE_EVENT; data: { user: { id: any } } }) => {
    //         if (message.event == MESSAGE_EVENT.NEW_MESSAGE) {
    //           console.log('new Message', message);
    //           if (message.data.user.id !== this.user.id) {
    //             this.channelService.setMessageAlertCount(1);
    //           }
    //         }
    //       }
    //     );
  }

  convertHTMLToPDF(htmlContent: string, filename?: string) {
    return this.http.post(
      `${this.API_BASE_URL}/calender/converthtmltopdf`,
      {
        HtmlContent: htmlContent,
        Filename: filename,
      },
      { responseType: 'blob' }
    );
  }
}
