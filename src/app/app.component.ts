// Angular
import { Component, HostListener } from '@angular/core';
import {
  NavigationEnd,
  RouteConfigLoadEnd,
  RouteConfigLoadStart,
  Router,
} from '@angular/router';

// RXJS
import { Subject } from 'rxjs/internal/Subject';
import { Subscription, filter, take, takeUntil } from 'rxjs';
import { UiStateService } from './suite/features/shared/services/ui-state.service';
import { NotifierService } from './suite/features/shared/services/notifier.service';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store';
import * as jobidActions from '@store/jobid.store';
import { AuthService } from './suite/features/shared/services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { AppService } from './app.service';
import { CookieService } from 'ngx-cookie-service';
import { ChatCall } from './suite/features/product-packages/features/chat/model/interfaces';
import { SwUpdate } from '@angular/service-worker';
import { environment } from 'src/environments/environments';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ExpiredDialogComponent } from './suite/features/shared/components/expired-dialog/expired-dialog.component';
import { AgendaService } from './suite/features/shared/services/agenda.service';
import { AgendaRunnerStatus } from './suite/features/shared/models/meeting';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  private unsubscribe: Subject<void> = new Subject();
  loading: boolean = false;
  loaderSubscription!: Subscription;
  showBackdrop = false;
  isLoading = false;

  showCall: boolean = false;
  autoJoin = false;
  // public showCall: boolean = false;
  callData!: ChatCall;
  user!: any;
  loadingMessageArray: any = [
    '⌛️  Please wait one moment...',
    '🛜  Your connection appears to be experiencing a delay...',
    "It's not on your end, it's on ours. Please bear with us for a moment while we resolve this",
    '💻 Consider resetting your router and reloading this page',
  ];
  loadingMessage: string = this.loadingMessageArray[0];
  isCallmaximized = false;
  dragPosition = { x: 0, y: 0 };
  generalLoad: boolean = true;
  isBooking: boolean = false;

  constructor(
    private app: AppService,
    private toast: ToastrService,
    private store$: Store,
    private auth$: AuthService,
    private router: Router,
    private dialog: MatDialog,
    private cookie$: CookieService,
    private _ui: UiStateService,
    private swUpdate: SwUpdate,
    private notifier: NotifierService,
    private agendaService: AgendaService
  ) {
    // disable logs in production
    if (environment.production) console.log = () => {};
    this.app.$isLoggedIn.subscribe((status) => console.log(status));

    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        take(1)
      )
      .subscribe((el: any) => {
        if (el.url.includes('booking') || el.url.includes('replies')) {
          this.isBooking = true;
        } else {
        }
      });
  }
  time = 1;
  loadingInterval: any;

  ngOnInit(): void {
    this.checkUpdate();
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        take(1)
      )
      .subscribe((el: any) => {
        console.log(el);
        let subdomain = environment.production
          ? document.location.hostname.split('.')[0]
          : this.cookie$.get('subdomain');

        if (el.url.includes('booking') || el.url.includes('replies')) {
          this.isBooking = true;
          this.generalLoad = false;
          this.auth$.subdomain.next(subdomain || 'api');
        }

        if (!['web', 'jobpro', 'pactocoin', 'api'].includes(subdomain)) {
          this.checkSubdomain(subdomain);
        } else {
          // localStorage.setItem('subdomain', subdomain);
          this.auth$.subdomain.next('api');
          this.checkAuth();
        }
      });

    this.loadingInterval = setInterval(() => {
      this.loadingMessage = this.loadingMessageArray[this.time];
      this.time++;
      if (this.time == 4) this.time = 0;
    }, 10000);
    this.loaderSubscription = this.router.events.subscribe((event: any) => {
      if (event instanceof RouteConfigLoadStart) {
        this.loading = true;
      } else if (event instanceof RouteConfigLoadEnd) {
        this.loading = false;
      }
    });
    // this.changeRef.detectChanges();
  }

  checkUpdate() {
    if (this.swUpdate.isEnabled) {
      this.swUpdate.versionUpdates.subscribe({
        next: (check) => {
          if (check.type == 'VERSION_DETECTED') {
            console.log(check);
            // window.location.reload()
          }
        },
      });
    }
  }

  checkSubdomain(subdomain: string) {
    console.log(subdomain, 'check subdomain');

    this.auth$
      .tenantCheck(subdomain)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe({
        next: (res) => {
          this.loading = false;
          localStorage.setItem('subdomain', subdomain);
          this.auth$.subdomain.next(subdomain);
          if (!this.isBooking) {
            this.checkAuth();
          } else {
            console.log('booked');

            this.generalLoad = false;
          }
        },
        error: (err) => {
          this.loading = false;
          this.toast.error('This Company does not exist');
          this.router.navigateByUrl('/not-found');
        },
      });
  }

  checkAuth() {
    let isCookie = this.cookie$.check('subdomain');
    let isToken = this.cookie$.check('token');

    console.log(isToken);

    if (isToken && !this.isBooking) {
      this.getNewData();
    } else {
      if (!this.isBooking) {
        this.auth$.logoutToken(window.location.href);
      } else {
        console.log('booked');
        this.generalLoad = false;
      }
      // this.auth$.logout();
    }
  }

  clearCookies() {
    this.cookie$.delete('token', '/', '.' + environment.domain);
    this.cookie$.delete('refreshToken', '/', '.' + environment.domain);
    this.cookie$.delete('subdomain', '/', '.' + environment.domain);
    this.cookie$.delete('AccountType', '/', '.' + environment.domain);
  }

  ngAfterViewInit(): void {
    this._ui.$backdropVisibility
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((show) => {
        console.log(show);
        this.showBackdrop = show;
      });

    setTimeout(() => {
      this.notifier.$isLoading
        .pipe(takeUntil(this.unsubscribe))
        .subscribe((loading) => (this.isLoading = loading));
    });
  }

  getNewData() {
    this.generalLoad = true;
    this.store$.dispatch(jobidActions.clearProfile());

    this.auth$.postLogin().subscribe({
      next: (res) => {
        if (res) {
          this.generalLoad = false;
          this.store$.dispatch(AuthActions.loginSuccess({ user: res }));
          setTimeout(() => {
            this.getCompanies();
            this.refreshImage();
          }, 1000);

          localStorage.setItem('loggedin', 'true');
        }
      },
      error: (err) => {
        console.log('error', err.error);
        let error1 =
          'Post Login failed. User does not have access to this application';

        if (err.error == error1) {
          this.toast.error(error1);
          this.loadingMessage = error1;
          clearInterval(this.loadingInterval);
          this.auth$.logout();
        } else {
          this.loadingMessage = 'Network Error... Please reload';
          clearInterval(this.loadingInterval);
        }
      },
    });
  }

  checkLoading: boolean = false;
  checkAccess() {
    this.checkLoading = true;
    this.auth$.getCompanySubscriptionStatus('Joble').subscribe({
      next: (res) => {
        this.checkLoading = false;
        if (!res.Data.FreeTrialExpired) {
          // this.openRoute(product)
        } else {
          let dialogConfig = new MatDialogConfig();
          dialogConfig.width = '40em';
          dialogConfig.data = 'Joble';
          this.dialog
            .open(ExpiredDialogComponent, dialogConfig)
            .afterClosed()
            .subscribe((el) => {
              console.log(el);
            });
        }
      },
    });
  }

  getCompanies() {
    this.auth$
      .getUserCompanies()
      .subscribe((res: any) =>
        res
          ? localStorage.setItem('workspaces', JSON.stringify(res.Data))
          : null
      );
  }

  refreshImage() {
    this.updateImage();
    setTimeout(() => {
      this.updateImage();
    }, 1000 * 60 * 30);
  }

  updateImage() {
    this.auth$
      .updateCompanyLogo()
      .pipe(takeUntil(this.unsubscribe))
      .subscribe({
        next: (res) => {
          console.log(res);
          if (res['ResponseCode'] == '200') {
            this.auth$.saveLogo(res['Data'].tenant.LogoUrl);
          }
        },
      });
  }

  @HostListener('window:beforeunload', ['$event'])
  beforeUnloadHandler(event: BeforeUnloadEvent): string | void {
    // Your logic before the page unloads
    // For example, check for unsaved changes
    const message = this.hasUnsavedChanges();
    if (message) {
      // Standard way to prompt user (browser may customize the message)
      event.preventDefault();
      event.returnValue = message;
      return message;
    }
  }

  hasUnsavedChanges(): string | false {
    let message: string | false = false;
    const state = this.agendaService.agendaRunnerState.value;
    if (state.status === AgendaRunnerStatus.Running) {
      message =
        'You have an agenda process running in the background. Do you want to leave?';
    }
    // Implement your logic to check for unsaved changes
    return message;
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this.auth$.clearStore();
    window.removeEventListener('beforeunload', this.beforeUnloadHandler);
  }
}
