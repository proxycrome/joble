import { Component, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, Subscription, Observable, takeUntil, tap } from 'rxjs';
import { menuConstants } from 'src/app/suite/features/shared/models/menu/menu.enum';
import {
  IPackageMenu,
  RightSidebarMenu,
} from 'src/app/suite/features/shared/models/menu/menu.interface';
import {
  Menu,
  RightMenu,
} from 'src/app/suite/features/shared/models/menu/menu.model';
import { AuthService } from 'src/app/suite/features/shared/services/auth.service';
import { UiStateService } from 'src/app/suite/features/shared/services/ui-state.service';
import { environment } from 'src/environments/environments';
// import { ChannelService } from '../../job-chat/services/channel.service';
import { Store } from '@ngrx/store';
import { ChatSocketService } from '../../chat/services/chat.socket.service';
import { GenericModalContainer } from 'src/app/suite/features/shared/modals/generic-modal-container/generic-modal-container.component';
import { AiOnboardingService } from 'src/app/suite/features/shared/services/ai-onboarding.service';
import { AvatarCharacterModel } from 'src/app/suite/features/shared/models/ai-models/avatar-character';
import * as aiActions from '@store/ai-avatar.store';
import { Actions, ofType } from '@ngrx/effects';
import { IntegrationDashboardComponent } from 'src/app/suite/features/shared/modals/integration/integration-dashboard/integration-dashboard.component';

@Component({
  selector: 'right-sidebar',
  templateUrl: './right-sidebar.component.html',
  styleUrls: ['./right-sidebar.component.scss'],
})
export class RightSidebarComponent implements OnInit {
  RIGHTMENU = new RightMenu();
  @Input() rightMenuItems: RightSidebarMenu[] = this.RIGHTMENU.menuList;

  hideRighBar: boolean = false;

  iconBaseUrl: string = environment.assetsIconsBaseUrl;
  imageBaseUrl: string = environment.assetsImagesBaseUrl;

  currentStep: number = 1;
  activeMenu: RightSidebarMenu | null = null;
  menuKey = 'right-sidebar__active-menu';

  isFloatingChartOpen: boolean = false;
  avatarCharacter!: AvatarCharacterModel | null;
  private unsubscribe: Subject<void> = new Subject();

  constructor(
    private aiOnboardingService: AiOnboardingService,
    private ui: UiStateService,
    private store$: Store,
    private actions$: Actions,
    private dialog: MatDialog
  ) {
    this.store$
      .select(aiActions.selectAvatar)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((avatar: any) => {
        this.avatarCharacter = avatar;
      });

    this.ui.$activeMenu.subscribe({
      next: (menu) => {
        if (menu) this.activeMenu = menu;
      },
    });
  }

  ngOnInit(): void {
    const menu = localStorage.getItem(this.menuKey);
    if (menu) {
      this.activeMenu = JSON.parse(menu);
      this.ui.updateRightSidebar(true);
    }
  }

  ngOnDestroy(): void {}

  toggleSidebar() {
    // this.hideRighBar = !this.hideRighBar;
    this.ui.changeIsShowRightBar(false);
    this.clearMenuSelection();
  }

  selectMenu(menu: RightSidebarMenu) {
    this.ui.changeIsFloatingChartOpen(!this.isFloatingChartOpen);

    if (JSON.stringify(menu) === JSON.stringify(this.activeMenu)) {
      // this.activeMenu = null;
      // this.ui.updateRightSidebar(false);
      this.clearMenuSelection();
      return;
    }

    // if (menu.name !== 'Britney') {
    //   this.ui.updateRightSidebar(true);
    // }

    // if (menu.name === 'Britney') {
    //   this.aiOnboardingService.changeStep(this.currentStep);
    // } else {
    //   this.activeMenu = menu;
    //   localStorage.setItem(this.menuKey, JSON.stringify(menu));
    // }
    this.ui.updateRightSidebar(true);
    this.activeMenu = menu;
    localStorage.setItem(this.menuKey, JSON.stringify(menu));
  }

  clearMenuSelection() {
    this.activeMenu = null;
    localStorage.removeItem(this.menuKey);
    this.ui.changeIsFloatingChartOpen(false);
    this.ui.updateRightSidebar(false);
    this.ui.setActiveMenu(null);
  }

  onImageError(event: any) {
    event.target.src = 'assets/icons/ai_onboarding.png'; // Fallback image
  }

  getTooltipText(menuName: string | undefined): string {
    if (menuName === 'Britney') {
      return this.avatarCharacter?.name && this.avatarCharacter?.name !== ''
        ? this.avatarCharacter?.name
        : 'Britney';
    }
    return menuName || ''; // Fall back to an empty string if menuName is undefined
  }

  openIntegration() {
    this.dialog.open(IntegrationDashboardComponent, { maxWidth: '90vw' });
  }
}
