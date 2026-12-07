import { Component, Input, OnInit } from '@angular/core';
import { environment } from 'src/environments/environments';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../services/auth.service';
import { ChatSocketService } from '../../../product-packages/features/chat/services/chat.socket.service';
import {
  CHAT_EVENTS,
  ChatUser,
  USER_STATUS_LIST,
  USER_STATUSES,
} from '../../../product-packages/features/chat/model/interfaces';
import { Store } from '@ngrx/store';
import { setChatUser } from '@store/chat-user.store/chat-user.actions';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';

@Component({
  selector: 'app-user-status-menu',
  templateUrl: './user-status-menu.component.html',
  styleUrls: ['./user-status-menu.component.scss'],
})
export class UserStatusMenuComponent implements OnInit {
  @Input() width: string = '';
  openStatusList = false;
  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  statusList = USER_STATUS_LIST;
  selectedStatus = this.statusList[0];
  user?: ChatUser;

  constructor(
    private auth$: AuthService,
    private toastr: ToastrService,
    private chatSocketService: ChatSocketService,
    private store: Store
  ) {
    // this.auth$.getUserOnlineStatus().subscribe((res: any) => {
    //   let stat = this.statusList.find((i) => i.name == res.Data);
    //   if (stat) this.selectedStatus = stat;
    // });
  }

  ngOnInit(): void {
    this.store.select(selectChatUser).subscribe((user) => {
      this.user = user;
      let stat = this.statusList.find((i) => i.name == user?.status);
      if (stat) this.selectedStatus = stat;
    });
  }

  closeStatusMenu() {
    this.openStatusList = false;
  }
  openStatusMenu() {
    this.openStatusList = !this.openStatusList;
  }

  selectStatusOption(status: any) {
    this.selectedStatus = status;
    this.changeStatus();
    this.closeStatusMenu();
  }

  changeStatus() {
    this.chatSocketService.emitEvent({
      event: CHAT_EVENTS.TOGGLE_STATUS,
      data: {
        status: this.selectedStatus.name as any,
      },
    });
    if (this.user) {
      this.store.dispatch(
        setChatUser({
          user: { ...this.user, status: this.selectedStatus.name as any },
        })
      );
    }

    let message = '';
    switch (this.selectedStatus.name) {
      case USER_STATUSES.ACTIVE:
        message =
          "You're now online and ready to go! Let's get things done. 🚀";
        break;
      case USER_STATUSES.AWAY:
        message =
          "You're away for now. Take your time, we'll be here when you get back! ⏳";
        break;
      case USER_STATUSES.OFFLINE:
        message = "You've gone offline. See you next time! 👋";
        break;
      case USER_STATUSES.OUT_OF_OFFICE:
        message = "You're out of office. Enjoy your time away! 🏖️";
        break;
    }
    this.toastr.success(message, '', { closeButton: false });
    // this.auth$.updateUserOnlineStatus(this.selectedStatus.name).subscribe({
    //   next: (res) => {
    //     this.toastr.success(res.ResponseMessage, 'Success');
    //   },
    //   error: (err) => {
    //     this.toastr.error(
    //       err.error.ResponseMessage || err.error.Data || err.error
    //     );
    //   },
    // });
  }
}
