import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { menuConstants } from '../models/menu/menu.enum';
import { IPackageMenu, RightSidebarMenu } from '../models/menu/menu.interface';
import { ActivatedRoute } from '@angular/router';
import { Chat } from '../../product-packages/features/chat/model/interfaces';
import { RightMenu } from '../models/menu/menu.model';

@Injectable({
  providedIn: 'root',
})
export class UiStateService {
  initialSidebarWidth: number = menuConstants.PKG_SIDEBAR_FULL_WIDTH_PX;
  initialSubmenuState: boolean = false;

  sidebarWidth = new BehaviorSubject<number>(this.initialSidebarWidth);
  $sidebarWidth = this.sidebarWidth.asObservable();

  dashboardUpdate = new BehaviorSubject<boolean>(false);
  $dashboardUpdate = this.dashboardUpdate.asObservable();

  refreshDashboard = new BehaviorSubject<boolean>(false);
  $refreshDashboard = this.refreshDashboard.asObservable();

  updateWorkCircleSource = new BehaviorSubject<boolean>(false);
  $updateWorkCircle = this.updateWorkCircleSource.asObservable();

  updateWorkCircleFilterValueSource = new BehaviorSubject<string>('');
  $updateWorkCircleFilterValue =
    this.updateWorkCircleFilterValueSource.asObservable();

  rightSidebar = new BehaviorSubject<boolean>(false);
  $rightSidebar = this.rightSidebar.asObservable();

  submenuOpen = new BehaviorSubject<boolean>(this.initialSubmenuState);
  $submenuOpen = this.submenuOpen.asObservable();

  selectedMenu = new BehaviorSubject<IPackageMenu | null>(null);
  $selectedMenu = this.selectedMenu.asObservable();

  activeMenu = new BehaviorSubject<RightSidebarMenu | null>(null);
  $activeMenu = this.activeMenu.asObservable();

  selectedChat = new BehaviorSubject<Chat | null>(null);
  $selectedChat = this.selectedChat.asObservable();

  backdropVisibility = new BehaviorSubject<boolean>(false);
  $backdropVisibility = this.backdropVisibility.asObservable();

  private isShowRightBarSource = new BehaviorSubject<boolean>(true);
  isShowRightBar$ = this.isShowRightBarSource.asObservable();

  private isFloatingChartOpenSource = new BehaviorSubject<boolean>(false);
  isFloatingChartOpen$ = this.isFloatingChartOpenSource.asObservable();

  private calendarActiveDate = new BehaviorSubject<Date>(new Date());
  calendarActiveDate$ = this.calendarActiveDate.asObservable();
  public isSideChatOpen$ = new BehaviorSubject<boolean>(false);

  isFetchingWorkCircleSource = new BehaviorSubject<boolean>(false);
  $isFetchingWorkCircle = this.isFetchingWorkCircleSource.asObservable();

  private isAiCallMinimised = new BehaviorSubject(false);
  public isAiCallMinimised$ = this.isAiCallMinimised.asObservable();

  constructor() {}

  updateSidebarWidth(width: any) {
    this.sidebarWidth.next(width);
  }

  updateRightSidebar(val: boolean) {
    this.rightSidebar.next(val);
  }

  toggleSubmenu(state: boolean) {
    this.submenuOpen.next(state);
  }

  persistMenuSelection(menu: IPackageMenu) {
    this.selectedMenu.next(menu);
  }

  toggleBackdropVisibility(show: boolean) {
    this.backdropVisibility.next(show);
  }

  changeIsShowRightBar(val: boolean): void {
    this.isShowRightBarSource.next(val);
  }

  changeIsFloatingChartOpen(val: boolean) {
    this.isFloatingChartOpenSource.next(val);
  }

  setActiveMenu(menu: RightSidebarMenu | null) {
    this.activeMenu.next(menu);
  }

  updateSelectedChat(menu: Chat) {
    this.selectedChat.next(menu);
  }

  setCalendarActiveDate(date: Date) {
    this.calendarActiveDate.next(date);
  }

  minimiseAICall() {
    this.isAiCallMinimised.next(true);
    this.setActiveMenu(null);
  }

  restoreAiCall() {
    this.isAiCallMinimised.next(false);
    const RIGHTMENU = new RightMenu();
    const menu = RIGHTMENU.menuList[0];
    this.setActiveMenu(menu);
  }
}
