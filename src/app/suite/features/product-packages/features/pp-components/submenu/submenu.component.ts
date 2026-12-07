import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { menuConstants } from 'src/app/suite/features/shared/models/menu/menu.enum';
import {
  IPackageMenu,
  IPackageSubmenu,
} from 'src/app/suite/features/shared/models/menu/menu.interface';
import { Menu } from 'src/app/suite/features/shared/models/menu/menu.model';
import { PermissionsService } from 'src/app/suite/features/shared/services/permissions.service';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'submenu',
  templateUrl: './submenu.component.html',
  styleUrls: ['./submenu.component.scss'],
})
export class SubmenuComponent implements OnInit, OnDestroy {
  MENU = new Menu();
  subscriptions: Subscription = new Subscription();

  sidebarFullWidth: number = menuConstants.PKG_SIDEBAR_FULL_WIDTH_PX;
  submenuTrayWidth: number = menuConstants.PKG_SUBMENU_TRAY_WIDTH_PX;
  currentSidebarWidth: number = this.sidebarFullWidth;
  isMenuOpen = false;

  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  closedClasses: string = '';
  openedClasses: string = `zt-w-${this.submenuTrayWidth}`;

  selectedMenu: IPackageMenu | null = null;

  constructor(private _ui: UiStateService, private router: Router, private permission$: PermissionsService) { }

  ngOnInit(): void {
    this.subscriptions.add(
      this._ui.$sidebarWidth.subscribe((width: number) => {
        this.currentSidebarWidth = width;
      })
    );

    this.subscriptions.add(
      this._ui.$submenuOpen.subscribe((state: boolean) => {
         console.log(state);
        this.isMenuOpen = state;

        this.computeClosedPosition();
      })
    );

    this.subscriptions.add(
      this._ui.$selectedMenu.subscribe((menu: any) => {
        let child
        if (menu?.children?.length) {
          child = menu.children.filter((m: any) => {
            if (m.role) {
              if (this.permission$.isPermitted(m.role)) return true
              else return false
            } else return true
          })
        }
        child ? menu.children = child : null
        this.selectedMenu = menu;
        console.log(this.selectedMenu);
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  computeClosedPosition() {
    let moveLeft = this.sidebarFullWidth + this.submenuTrayWidth;
    if (moveLeft) {
      this.closedClasses = `zt-w-${this.submenuTrayWidth} zt-ml--${moveLeft}px`;
    }
  }

  closeMenu() {
    this._ui.toggleSubmenu(false);
  }

  selectSubmenu(submenu: IPackageSubmenu) {
     console.log(submenu);
  }

  navigateTo(route: any) {
    if (route.route) {
      this.router.navigate([`${route.route}`], { queryParams: route.query });
      this.closeMenu();
    }
  }
}
