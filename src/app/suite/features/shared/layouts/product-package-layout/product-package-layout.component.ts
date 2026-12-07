import { Component, Inject, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Route, Router } from '@angular/router';
import { environment } from 'src/environments/environments';
import { TodoService } from '../../services/todo.service';
import { Observable, Subject, takeUntil } from 'rxjs';
import { Actions, ofType } from '@ngrx/effects';
import * as notificationActions from '@store/notification';
import { Store } from '@ngrx/store';
// import { ChannelService } from '../../../product-packages/features/job-chat/services/channel.service';
// import { MESSAGE_EVENT } from '../../../product-packages/features/job-chat/model/event_payload';
// import { UserService } from '../../../product-packages/features/job-chat/services/user.service';
import { ChatSocketService } from '../../../product-packages/features/chat/services/chat.socket.service';
import { TeamSubscriptionService } from '../../services/team-subscription.service';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';
import { PreloadService } from '../../services/preload.service';
import introJs from 'intro.js';
import { CookieService } from 'ngx-cookie-service';
import { PushNotificationService } from '../../services/push-notification.service';

@Component({
  selector: 'product-package-layout',
  templateUrl: './product-package-layout.component.html',
  styleUrls: ['./product-package-layout.component.scss'],
})
export class ProductPackageLayoutComponent {
  private unsubscribe: Subject<void> = new Subject();
  @Input() openedBoxes: any;
  showChat: boolean = true;
  showFloatingChat: boolean = false;

  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;

  openAside = false;
  teamAside = false;
  notifications$!: Observable<any>;
  hasError$!: Observable<any>;
  alertCount = 0;
  user!: any;

  constructor(
    private todo$: TodoService,
    private router: Router,
    private action$: Actions,
    private store$: Store,
    private chatSocketService: ChatSocketService,
    // private userService: UserService,
    private teamService: TeamSubscriptionService,
    private preloader: PreloadService,
    private cookie: CookieService,
    private pushNotificationService: PushNotificationService
  ) {
    this.store$.select(selectChatUser).subscribe((user) => {
      this.user = user;
    });
    this.todo$.$todoDetailCtrl
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((val) => {
        this.openAside = val;
      });

    this.teamService.$openTeamAside
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((val) => {
        this.teamAside = val;
      });
  }

  ngOnInit(): void {
    this.router.events.subscribe((e) => {
      if (this.router.url?.includes('chat')) {
        this.showChat = false;
        this.showFloatingChat = false;
      }
    });

    this.chatSocketService.totalUnReadCount$.subscribe({
      next: (count) => {
        this.alertCount = count;
      },
    });

    const isNewUser = this.cookie.get('isNewUser') === 'true';

    if (isNewUser) {
      Promise.all([
        this.preloader.loader({
          isAppend: true,
          src: 'https://cdn.jsdelivr.net/npm/intro.js@8.3.2/intro.min.js',
          tag: 'script',
          isHidden: true,
        }),

        this.preloader.loader({
          isAppend: true,
          src: 'https://cdn.jsdelivr.net/npm/intro.js@8.3.2/minified/introjs.min.css',
          tag: 'link',
          isHidden: true,
        }),
      ]).then(() => {
        this.initIntro();
      });
    }
  }

  ngAfterViewInit(): void {
    // this.notifications$.pipe(takeUntil(this.unsubscribe)).subscribe({
    //   next: (message) => {
    //     if (message) {
    //       console.log(message);
    //     }
    //   },
    // });
    // this.hasError$.subscribe({
    //   next: (err) => {
    //     console.log(err);
    //   },
    // });
  }

  openChatBox(id: string) {
    this.openedBoxes.push(id);
  }

  toggleFloatingchat(showChat: boolean) {
    this.showFloatingChat = !this.showFloatingChat;
  }

  closeDrawer() {
    this.todo$.updateTodoDetailCtrl(false);
    this.teamService.asidesubject.next(false);
  }

  ngOnDestory() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  initIntro() {
    introJs()
      .setOptions({
        tooltipClass: 'zt-intro-tooltip',
        highlightClass: 'customHighlight',
        exitOnOverlayClick: false,
        disableInteraction: false,
        showButtons: true,
        nextLabel: '',
        prevLabel: '',
        doneLabel: '',

        steps: [
          {
            intro: `<p style="font-size: 20px; font-weight: 600; color: #1B1C1E; text-align: center;">Welcome Admin!</p><p style="font-size: 14px; text-align: center">Let me show you around Joble</p>`,
          },
          {
            intro: 'Click here to start onboarding users',
            element: document.getElementById('btn-admin-console'),
            position: 'bottom-left-aligned',
          },
        ],
      })
      .start();
    this.cookie.delete('isNewUser');
  }
}
