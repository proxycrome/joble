import { CommonModule, DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Inject,
  NgZone,
  type OnInit,
} from '@angular/core';
import { Observable, Subject, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environments';
import * as notificationActions from '@store/notification';
import * as NotificationSelectors from '@store/notification';
import * as authActions from '@store/auth.store';
import * as UserActions from '@store/user.store';
import { Store } from '@ngrx/store';
import {
  ITenantUser,
  PersistUserService,
} from 'src/app/suite/features/shared/services/persist-user.service';
import { GenericModalContainer } from 'src/app/suite/features/shared/modals/generic-modal-container/generic-modal-container.component';
import { MatDialog } from '@angular/material/dialog';
import { packageStructure } from 'src/app/suite/features/shared/components/app-tray-two/app-tray-two.component';
import { BaseUrlService } from 'src/app/suite/features/shared/services/base-url.service';
import { AuthService } from 'src/app/suite/features/shared/services/auth.service';
import * as AuthActions from '@store/auth.store';
import { userProfileModel } from 'src/app/suite/features/shared/models/user/profile.model';
import { Actions, ofType } from '@ngrx/effects';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import { Update } from '@ngrx/entity';
import { getDateFormat } from 'src/app/suite/features/shared/directives/date-format';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import * as jobidActions from '@store/jobid.store';
import { NotificationModel } from 'src/app/suite/features/shared/models/others/notification.model';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { ResetPasswordComponent } from 'src/app/suite/features/shared/components/reset-password/reset-password.component';
import { Router } from '@angular/router';

interface WorkspaceModel {
  Id: string;
  name: string;
  imgUrl: string;
  subdomain: string;
  Email: string;
}

@Component({
  selector: 'app-generic',
  templateUrl: './generic.component.html',
  styleUrls: ['./generic.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GenericComponent implements OnInit {
  notifications$: Observable<string[]> = new Observable();
  notifications: any = [];

  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl: string = environment.assetsImagesBaseUrl;

  showWorkspaceOptions = false;
  showPkgs = false;
  show: boolean = true;

  workspaceOptions: WorkspaceModel[] = [];
  selectedWorkspace: WorkspaceModel = {
    Id: '1',
    name: 'No workspace found',
    imgUrl: '',
    subdomain: '',
    Email: '',
  };

  private unsubscribe: Subject<void> = new Subject();
  userCompany: any;
  showProfile = false;
  // currentUser: userProfileModel = new userProfileModel();
  currentUser: any;
  profile: any;
  plan: any;
  isRightOpen: boolean = false;
  authUser: any;
  unreadNotificationCount$!: Observable<number>;
  defaultImage: boolean = false;
  showNotification: boolean = false;
  noticount: number = 0;
  adminConsole = { pkgAlias: 'admin', name: 'Admin', icon: 'logos/admin.svg', route: 'https://admin.jobpro.app/', isActive: true, color: '#d25673', external: true }

  constructor(
    private store$: Store,
    private auth$: AuthService,
    private persistUser$: PersistUserService,
    private ui: UiStateService,
    private base$: BaseUrlService,
    private actions: Actions,
    private notifier$: NotifierService,
    private router$: Router,
    private ngZone: NgZone,
    @Inject(DOCUMENT) private document: Document,
    private dialog: MatDialog
  ) {
    // this.notifier$.orderFoodItem().then((value) => {
    //   console.log(value, 'listen');
    // })
    // this.notifications = this.store$.select(NotificationSelectors.selectUnreadNotifications)
    this.unreadNotificationCount$ = this.store$.select(
      NotificationSelectors.selectUnreadNotificationsCount
    );
    this.unreadNotificationCount$.subscribe((e) => this.noticount = e)
    // this.store$.dispatch(jobidActions.getUserJobIdProfile({ userId: this.currentUser.UserId }))
    this.getGenericDetails();
    this.getUserDetails();

    this.ui.$rightSidebar.subscribe((e) => (this.isRightOpen = e));

    this.setWorkspace()
    this.auth$.$generic.pipe(takeUntil(this.unsubscribe)).subscribe({
      next: (stat: boolean) => {
        if (stat) {
          this.getGenericDetails();
        }
      },
    });
    this.store$
      .select(authActions.selectCurrentUserData)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((user: any) => {
        this.authUser = user;
      });
    this.persistUser$.$tenantUser
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((data: ITenantUser) => {
        if (data.subdomain && data.userData['Id']) {
          // this.iframePost(data.userData, data.subdomain, data.appName);
          // setTimeout(() => {
          //     this.iframePost(data.userData, data.subdomain, data.appName);
          // }, 500);
          this.performSwitch(data.userData, data.subdomain, data.appName);
          this.persistUser$.updateTenantUser({
            userData: {},
            subdomain: '',
            appName: '',
          });
        }
        // this.cdr.detectChanges();
      });

    this.persistUser$.$meetingUser
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((data) => {

        if (data.link) {
          this.joinMeeting(this.authUser, data.link);
          this.persistUser$.updateMeetingUser({ link: '' });
        }
      });
  }

  setWorkspace() {
    let workspaces = localStorage.getItem('workspaces');
    if (workspaces) {
      let work = JSON.parse(workspaces);
      work.map((el: any) => [
        this.workspaceOptions.push({
          Id: el.tenant?.Id,
          name: el?.tenant?.CompanyName,
          imgUrl: el?.tenant?.LogoUrl,
          subdomain: el?.tenant?.Subdomain,
          Email: el?.Email
        }),
      ]);
    }
  }

  noImage() {
    this.defaultImage = true
  }

  getUserDetails() {
    this.store$
      .select(authActions.selectCurrentUserProfile)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((user) => {
        console.log(user);

        user ? (this.currentUser = user) : null;
      });
  }

  role: any = '';
  isAdmin: boolean = false;
  env: 'STAGING' | 'PRODUCTION' = environment.environment == 'STAGING' ? 'STAGING' : 'PRODUCTION'

  selectionMade(pkg: packageStructure) {
    let route = this.env == 'STAGING' ? 'https://admin.pactocoin.com/' : 'https://admin.jobpro.app/'
    // console.log(this.env, route, environment.domain);

    if (pkg.name == 'Admin') {
      window.open(route, '_blank');
      return
    }
  }

  getGenericDetails() {
    this.store$
      .select(authActions.selectCurrentUserCompany)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((company) => {
        this.userCompany = company;
        this.selectedWorkspace = {
          Id: this.userCompany?.tenant?.Id,
          name: this.userCompany?.tenant?.CompanyName,
          imgUrl: this.userCompany?.tenant?.LogoUrl,
          subdomain: this.userCompany?.tenant?.Subdomain,
          Email: this.userCompany?.tenant?.Email
        };
        this.defaultImage = false

        this.plan = this.userCompany?.tenant?.Plans.find(
          (e: any) => e.Application == 'Joble'
        );
      });

    this.store$
      .select(authActions.selectCurrentUserRole)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((el) => this.role = el)

    if (this.role == 'Super Admin') {
      this.isAdmin = true
    }
    // this.actions.pipe(ofType(UserActions.getUserJobIdProfileSuccess))

    // this.store$
    //   .select(jobidActions.selectJobIdProfile)
    //   .pipe(takeUntil(this.unsubscribe))
    //   .subscribe((result: any) => {
    //     console.log(result, 'jobid');
    //     if (result) {
    //       this.profile = result;
    //       // this.updateGeneric()
    //     }
    //   });
  }

  performSwitch(tenant: any, subdomain: any, app = 'joble') {
    if (tenant && subdomain && app) {
      const link = this.base$.getAppOnSubdomain(subdomain, app);
      const targetDomain = this.base$.getIFrameOnSubdomain(subdomain, app);

      // this.ngZone.run(() => { window.open(link, '_blank') })

      // // Create iFrame
      let iFrame = this.appendFrame(targetDomain);
      setTimeout(() => {
        let iWindow = (iFrame as HTMLIFrameElement).contentWindow;
        if (iWindow) {
          try {
            iWindow.postMessage(
              JSON.stringify({ key: 'tenantUser', data: tenant }),
              targetDomain
            );
            setTimeout(() => {
              // console.log(iWindow?.fetch(targetDomain) , 'posted check');
              console.log(targetDomain, 'posted check');
              console.log(tenant, 'posted check');
              this.ngZone.run(() => {
                window.open(link, '_blank');
              });
            }, 500); // Optional
          } catch (e) {
            alert('Pls try again!');
          }
        }
      }, 1000); // Some delay
    }
  }

  joinMeeting(tenant: any, link: string) {
    if (tenant && link) {
      // const link = 'https://webrtc.pactocoin.com';
      // const link = 'http://localhost:5173/5eg-2o16-l2p';
      // const targetDomain = 'http://localhost:5173/iframe.html';
      // const targetDomain = 'https://webrtc.pactocoin.com/index.html';
      const targetDomain = this.base$.getRTCIFrameOnSubdomain();
      link = link.replace('webrtc', 'rtc');
      this.ngZone.run(() => {
        window.open(link, '_blank');
      });

      // Create iFrame
      // let iFrame = this.appendFrame(targetDomain);
      // setTimeout(() => {
      //     let iWindow = (iFrame as HTMLIFrameElement).contentWindow;
      //     if (iWindow) {
      //         try {
      //             let msg = { key: 'tenantUser', data: tenant }
      //             iWindow.postMessage(JSON.stringify(msg), targetDomain);
      //             setTimeout(() => {
      //                 // console.log(iWindow?.fetch(targetDomain) , 'posted check');
      //                 console.log(targetDomain, 'posted check');
      //                 // console.log(msg, 'posted check');
      //                 // this.ngZone.run(() => { window.open(link, '_blank') })
      //                 this.ngZone.run(() => { window.open(link, '_blank') })
      //             }, 500); // Optional
      //         }
      //         catch (e) {
      //             alert('Pls try again!');
      //         }
      //     }
      // }, 1000); // Some delay
    }
  }

  appendFrame(src: any) {
    const iframe = document.createElement('iframe');
    iframe.id = 'user-iframe';
    iframe.style.display = 'none';
    (<HTMLIFrameElement>iframe).src = src;

    document.body.appendChild(iframe);
    return this.document.getElementById('user-iframe');
  }

  ngOnInit(): void {
    // this.store$.select(notificationActions.selectAllNotifications)
    //     .pipe(takeUntil(this.unsubscribe))
    //     .subscribe(notifications => {
    //         notifications.sort((a: { Notification: { CreatedAt: string | number | Date; }; }, b: { Notification: { CreatedAt: string | number | Date; }; }) => {
    //             const dateA = new Date(a.Notification.CreatedAt).getTime();
    //             const dateB = new Date(b.Notification.CreatedAt).getTime();
    //             return dateB - dateA;
    //           });
    //         this.notifications = notifications.filter(e => !e.IsRead)
    //     });
  }

  updateWorkspaceSelection(workspace: WorkspaceModel) {
    if (workspace.Id) {
      this.invokeModal('workspace-otp', workspace);
    }
  }

  openId() {
    // let subdomain = this.userCompany?.tenant?.Subdomain;
    // console.log(subdomain, 'subdomain');

    this.router$.navigateByUrl('/suite/pkg/project/settings')
    // if (this.authUser) {
    //   const link = `https://${subdomain}.id.${this.base$.getHostName()}/#/main/individual/profile`;
    //   const targetDomain = this.base$.getIFrameOnSubdomain(subdomain, 'id');

    //   // Create iFrame
    //   let iFrame = this.appendFrame(targetDomain);
    //   setTimeout(() => {
    //     let iWindow = (iFrame as HTMLIFrameElement).contentWindow;
    //     if (iWindow) {
    //       try {
    //         let msg = { key: 'tenantUser', data: this.authUser };
    //         iWindow.postMessage(JSON.stringify(msg), targetDomain);
    //         setTimeout(() => {
    //           this.ngZone.run(() => {
    //             window.open(link, '_blank');
    //           });
    //           console.log(targetDomain, 'posted check');
    //         }, 200); // Optional
    //       } catch (e) {
    //         alert('Pls try again!');
    //       }
    //     }
    //   }, 1000); // Some delay
    // }
  }

  pkgSelected(selection: packageStructure) {
    let subdomain = this.userCompany?.tenant?.Subdomain;
    let appName = selection.pkgAlias;

    if (this.authUser && subdomain && appName)
      this.persistUser$.updateTenantUser({
        userData: this.authUser,
        subdomain,
        appName,
      });
  }

  iframePost(userData: any, subdomain: string, appName: string) {
    const link = this.base$.getAppOnSubdomain(subdomain, appName);
    const targetDomain = this.base$.getIFrameOnSubdomain(subdomain, appName);

    if (userData['Id'] && subdomain && appName)
      this.appendIframeToBody(targetDomain, appName)
        .then((iframe) => {
          console.log('Iframe appended:', iframe, link);
          let iWindow = (iframe as HTMLIFrameElement).contentWindow;

          // Notifies only Approved Origin
          if (iWindow) {
            iWindow.postMessage(
              JSON.stringify({ key: 'tenantUser', data: userData }),
              targetDomain
            );
            setTimeout(() => {
              this.ngZone.run(() => {
                window.open(link, '_blank');
              });
            }, 500);
          }
        })
        .catch((error) => {
          console.error('Error:', error);
        });
  }

  appendIframeToBody(src: string, appName: string) {
    return new Promise((resolve, reject) => {
      const iframe = document.createElement('iframe');
      iframe.id = `${appName}-iframe`;
      iframe.style.display = 'none';
      (<HTMLIFrameElement>iframe).src = src;

      // Create a MutationObserver to observe changes in the DOM
      const observer = new MutationObserver((mutationsList) => {
        for (const mutation of mutationsList) {
          if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
            // Check if the iframe has been added to the body
            if (this.document.getElementById(`${appName}-iframe`)) {
              // If the iframe is in the body, resolve the Promise
              resolve(iframe);
              observer.disconnect(); // Stop observing
            }
          }
        }
      });

      // Append the iframe to the body
      document.body.appendChild(iframe);

      // Start observing the DOM changes
      observer.observe(document.body, { childList: true });
    });
  }

  invokeModal(target: string, data: any): void {
    const dialogRef = this.dialog.open(GenericModalContainer, {
      data: { closeBtn: true, switch: target, data: data },
    });
    dialogRef.afterOpened().subscribe(() => { });
    dialogRef.afterClosed().subscribe((result) => {
      if (target === 'workspace-otp') {
        if (result) {
          this.selectedWorkspace = data;
          this.showProfile = true;
        }
      }
    });
  }

  resetPass() {
    // const dialogRef = this.dialog.open(ResetPasswordComponent, {
    // });
    // dialogRef.afterClosed().subscribe((result) => {
    //   if(result){

    //   }
    // });

    this.router$.navigateByUrl('/suite/pkg/project/settings')
  }
}
