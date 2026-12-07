import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { UiStateService } from '../../services/ui-state.service';
import { RightMenu } from '../../models/menu/menu.model';
import {
  Chat,
  CHAT_TYPE,
} from '../../../product-packages/features/chat/model/interfaces';
import { Store } from '@ngrx/store';
import { selectChatById } from '../../../../../store-core/store/chat/chat.selector';

export interface CircleConfig {
  imgUrl?: string;
  name: string;
  badge: number;
  role: string;
  callid: string;
  userid: string;
  dm?: any;
}

@Component({
  selector: 'app-dashboard-circle-profile',
  templateUrl: './dashboard-circle-profile.component.html',
  styleUrls: ['./dashboard-circle-profile.component.scss'],
})
export class DashboardCircleProfileComponent implements OnInit {
  @Input({ required: true }) config: CircleConfig = {
    imgUrl: '',
    name: '',
    badge: 0,
    role: '',
    callid: '',
    userid: '',
  };
  RIGHTMENU = new RightMenu().menuList[2];
  selectedChat!: Chat;

  constructor(
    private router: Router,
    private ui: UiStateService,
    private store$: Store
  ) {}

  ngOnInit(): void {
    this.store$.select(selectChatById(this.config.callid)).subscribe({
      next: (chat) => {
        if (chat) this.selectedChat = chat;
      },
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['config'].currentValue) {
      this.config = changes['config'].currentValue;
    }
  }

  openMsg() {
    this.ui.changeIsFloatingChartOpen(true);
    this.ui.updateRightSidebar(true);

    localStorage.setItem(
      'right-sidebar__active-menu',
      JSON.stringify(this.RIGHTMENU)
    );
    this.ui.setActiveMenu(this.RIGHTMENU);
    this.ui.updateSelectedChat(this.selectedChat);
    this.ui.changeIsShowRightBar(true);

    // this.router.navigateByUrl(`/suite/pkg/jobchat/${this.config.callid}`)
  }
}
