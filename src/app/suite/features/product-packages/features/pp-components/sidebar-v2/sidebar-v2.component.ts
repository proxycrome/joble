// Angular
import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subject, Subscription, takeUntil } from 'rxjs';
// App
import { menuConstants } from 'src/app/suite/features/shared/models/menu/menu.enum';
import { IPackageMenu } from 'src/app/suite/features/shared/models/menu/menu.interface';
import { Menu } from 'src/app/suite/features/shared/models/menu/menu.model';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
// ENV
import { environment } from 'src/environments/environments';

import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { AuthService } from 'src/app/suite/features/shared/services/auth.service';
import { MatDialog } from '@angular/material/dialog';
import { GenericModalContainer } from 'src/app/suite/features/shared/modals/generic-modal-container/generic-modal-container.component';
// import { ChannelService } from '../../job-chat/services/channel.service';
import { Store } from '@ngrx/store';
// import { updateTotalUnReadCount } from '../../chat/state/chat/chat.actions';
// import { CHAT_EVENTS, ChatPayload } from '../../chat/model/interfaces';
import { ChatSocketService } from '../../chat/services/chat.socket.service';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { ToastrService } from 'ngx-toastr';
import { toggleActivityPayload } from 'src/app/suite/features/shared/models/user/user.model';
import * as AuthActions from '@store/auth.store';

@Component({
  selector: 'sidebar-v2',
  templateUrl: './sidebar-v2.component.html',
  styleUrls: ['./sidebar-v2.component.scss'],
})
export class SidebarV2Component implements OnInit {
  MENU = new Menu();
  @Input() menuItems: IPackageMenu[] = this.MENU.items;
  @Input() NavLink: any = 0;
  private unsubscribe: Subject<void> = new Subject();

  subscriptions: Subscription = new Subscription();

  // menuItems: IPackageMenu[] = this.MENU.items;
  // IDItems: IPackageMenu[] = this.MENU.jobIdMenu;
  settingsNav: IPackageMenu = this.MENU.settingsMenu;
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl: string = environment.assetsImagesBaseUrl;

  fullWidth: number = menuConstants.PKG_SIDEBAR_FULL_WIDTH_PX;
  collapsedWidth: number = menuConstants.PKG_SIDEBAR_COLLAPSED_WIDTH_PX;

  activeNavLink: any = this.menuItems[this.NavLink];
  isExpanded = true;
  selectedMenu: IPackageMenu | null = null;
  logo: string = 'joble_sidebar-logo.png';
  alertCount = 0;
  totalUnReadCount = 0;
  activityStatus: boolean = false;
  userId: string = '';

  constructor(
    private _ui: UiStateService,
    private auth$: AuthService,
    private dialog: MatDialog,
    // private activatedRoute: ActivatedRoute,
    // private channelService: ChannelService,
    private router: Router,
    private store$: Store,
    private toastr$: ToastrService,
    private notifier: NotifierService,
    private chatSocketService: ChatSocketService
  ) {
    router.events.pipe().subscribe((e: any) => {
      let url = e?.routerEvent?.url.toString();
      if (url) {
        if (url != '/') {
          this.menuItems.map((link: any) => {
            if (url?.includes(link.route)) {
              this.activeNavLink = link;
              this.selectedMenu = link;
            } else if (url?.includes('company-dashboard')) {
              this.activeNavLink = this.menuItems[0];
              this.selectedMenu = this.menuItems[0];
            } else if (url?.includes('/suite/pkg/project/settings')) {
              this.activeNavLink = this.settingsNav;
              this.selectedMenu = this.settingsNav;
            }
          });
        } else {
          this.activeNavLink = this.menuItems[0];
          this.selectedMenu = this.menuItems[0];
        }
      }
    });

    this.store$
      .select(AuthActions.selectCurrentUserId)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((id) => (this.userId = id || ''));

    this.toggleSiderWidth();
    // let menu = localStorage.getItem('currentProduct')
    // if(menu){
    //   let m = JSON.parse(menu)
    //   this.logo = m.icon.replace('svg', 'png')
    //   if(m.name == 'JobID'){
    //     this.menuItems = this.MENU.jobIdMenu
    //     this.activeNavLink = this.menuItems[1]
    //   }
    // }
  }

  ngOnInit(): void {
    this.chatSocketService.totalUnReadCount$.subscribe((count) => {
      this.totalUnReadCount = count;
    });
    // this.activeNavLink = this;
    // this.channelService.resetMessageAlert();
    // this.channelService.messageAlerts.subscribe({
    //   next: (count) => {
    //     this.alertCount = count;
    //     console.log('count from sidenav', this.alertCount);
    //   },
    // });

    this.getActivity();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  getActivity() {
    this.auth$
      .getActivity()
      .pipe(takeUntil(this.unsubscribe))
      .subscribe({
        next: (res) => {
          this.activityStatus = res.Data?.LogActivity;
        },
      });
  }

  selectMenu(menu: IPackageMenu) {
    if (menu.name === 'JobChat') {
      this.chatSocketService.totalUnReadCount$.next(0);
    }
    console.log(menu['name']);
    if (menu['name'] == 'Notifications')
      this.invokeModal('notifications', menu['route']);

    this.selectedMenu = menu;
    // this.activeNavLink = menu;
    // Actual Menu
    this._ui.persistMenuSelection(menu);
    // Open Submenu Tray
    this._ui.toggleSubmenu(true);
  }

  toggleSiderWidth() {
    this.isExpanded = !this.isExpanded;

    if (this.isExpanded) {
      this._ui.updateSidebarWidth(this.fullWidth);
    } else {
      this._ui.updateSidebarWidth(this.collapsedWidth);
    }
  }

  setActivity(bool: boolean) {
    let payload: toggleActivityPayload = {
      categories: [],
      eraseAcitivity: 1,
      logActivity: bool,
      teamId: '',
      userIds: [this.userId],
    };

    this.notifier.updateLoading(true);
    this.auth$
      .toggleActivity(payload)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe({
        next: (res) => {
          this.notifier.updateLoading(false);
          this.toastr$.success(res.ResponseMessage);
        },
        error: (err) => {
          this.notifier.updateLoading(false);
          this.activityStatus = false;
          this.toastr$.error(
            err.error.ResponseMessage || err.error.message,
            'Failed'
          );
        },
      });
  }

  navigateTo(route: String) {
    console.log(route);
    if (route) {
      return this.router.navigate([route]);
    }
    return;
  }

  logout() {
    this.auth$.logout();
  }

  invokeModal(target: string, nextUrl: string): void {
    const dialogRef = this.dialog.open(GenericModalContainer, {
      data: { closeBtn: true, switch: target, data: nextUrl },
    });
    dialogRef.afterOpened().subscribe(() => {});
    dialogRef.afterClosed().subscribe((result) => {});
  }
}
