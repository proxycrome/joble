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
  selector: 'app-job-log',
  templateUrl: './job-log.component.html',
  styleUrls: ['./job-log.component.scss']
})
export class JobLogComponent implements OnDestroy, OnInit {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl = environment.assetsImagesBaseUrl;
  MENU = new Menu();
  subscriptions: Subscription = new Subscription();

  sidebarFullWidth: number = menuConstants.PKG_SIDEBAR_FULL_WIDTH_PX;
  currentSidebarWidth: number = this.sidebarFullWidth;

  widthStyle = '';
  isShowRightBar!: boolean;
  showToggle!: boolean;
  toggleIconUrl: string = "right-sidebar-arrow.png";
  screenWidth!: number;

  constructor(private _ui: UiStateService) {
    this._ui.isShowRightBar$.subscribe(res => {
      this.isShowRightBar = res;
    });
    this.getScreenWidth();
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

  getMousePosition(event: any) {
    const sizeToShowIcon = this.screenWidth - 40;
    if (event.x > sizeToShowIcon) {
      this.showToggle = true
    } else {
      this.showToggle = false;
    }
  }

  toggle() {
    this._ui.changeIsShowRightBar(true)
  }

  changeImageUrl() {
    this.toggleIconUrl = "direction-left.png";
  }

  resetImageUrl() {
    this.toggleIconUrl = "right-sidebar-arrow.png";
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.getScreenWidth();
  }

  getScreenWidth() {
    this.screenWidth = window.innerWidth;
  }

}
