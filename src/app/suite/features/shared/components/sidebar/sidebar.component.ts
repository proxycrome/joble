// Angular
import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
// App
import { menuConstants } from 'src/app/suite/features/shared/models/menu/menu.enum';
import { IPackageMenu } from 'src/app/suite/features/shared/models/menu/menu.interface';
import { Menu } from 'src/app/suite/features/shared/models/menu/menu.model';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';

// ENV
import { environment } from 'src/environments/environments';

import { ActivatedRoute, Router } from '@angular/router';
// import { ChannelService } from "../../../product-packages/features/job-chat/services/channel.service";

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent implements OnInit, OnDestroy {
  @Input()
  menuItems!: IPackageMenu[];

  @Input()
  settingsNav!: IPackageMenu;

  @Input()
  logo: string = '';

  isExpanded = true;
  activeNavLink: any;
  selectedMenu: IPackageMenu | null = null;

  subscriptions: Subscription = new Subscription();
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl: string = environment.assetsImagesBaseUrl;

  fullWidth: number = menuConstants.PKG_SIDEBAR_FULL_WIDTH_PX;
  collapsedWidth: number = menuConstants.PKG_SIDEBAR_COLLAPSED_WIDTH_PX;

  alertCount = 0;

  constructor(
    private _ui: UiStateService,
    //private auth$: AuthService,
    private router: Router
  ) {
    // let menu = localStorage.getItem('currentProduct')
    // if(menu) {
    //   let m = JSON.parse(menu)
    //   this.logo = m.icon.replace('svg', 'png')
    //   if(m.name == 'JobID'){
    //     this.menuItems = this.MENU.jobIdMenu
    //     this.activeNavLink = this.menuItems[1]
    //   }
    // }
  }

  ngOnInit(): void {
    if (this.menuItems.length) {
      this.activeNavLink = this.menuItems[0];
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  selectMenu(menu: IPackageMenu) {
    this.selectedMenu = menu;
    this.activeNavLink = menu;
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

  navigateTo(route: String) {
    if (route) {
      return this.router.navigate([route]);
    }
    return;
  }

  logout() {
    //this.auth$.logout()
  }
}
