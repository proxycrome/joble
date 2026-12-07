// Angular
import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
// RXJS
import { pipe, Subscription, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environments';
// Model
import { Menu } from '../../../shared/models/menu/menu.model';
import { menuConstants } from '../../../shared/models/menu/menu.enum';
import { UiStateService } from '../../../shared/services/ui-state.service'

@Component({
  selector: 'app-job-notification',
  templateUrl: './job-notification.component.html',
  styleUrls: ['./job-notification.component.scss']
})
export class JobNotificationComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;
  MENU = new Menu();
  subscriptions: Subscription = new Subscription();

  sidebarFullWidth: number = menuConstants.PKG_SIDEBAR_FULL_WIDTH_PX;
  currentSidebarWidth: number = this.sidebarFullWidth;

  widthStyle = '';

  constructor(private _ui: UiStateService) {
  }

  ngOnInit(): void {
    this.subscriptions.add(
      this._ui.$sidebarWidth.subscribe((width: number) => {
        this.currentSidebarWidth = width;

        this.computeDashboardWidth();
      }));
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  computeDashboardWidth() {
    this.widthStyle = `calc(100vw - ${this.currentSidebarWidth}px)` ;
     console.log( this.widthStyle)
  }
}
