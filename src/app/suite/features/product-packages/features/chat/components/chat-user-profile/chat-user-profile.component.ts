import { Component, Inject, OnInit } from '@angular/core';
import { ChatSocketService } from '../../services/chat.socket.service';
import { ChatService } from 'src/app/suite/features/shared/services/chat.service';
import {
  Chat,
  CHAT_CALL_TYPE,
  ChatUser,
  FileDto,
  USER_STATUS_MAP,
  USER_STATUSES,
  UserConnectionStatus,
} from '../../model/interfaces';
import { DIALOG_DATA } from '@angular/cdk/dialog';
import { ChatSocket } from 'src/app/suite/features/shared/sockets/chat.socket';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { Store } from '@ngrx/store';
import { selectUserConnectionById } from '@store/user-connection.store';
import { Subject, takeUntil } from 'rxjs';
import { MeetingModalComponent } from '../../../jobble-calendar/modals/meeting-modal/meeting-modal.component';
import { selectChatById } from '@store/chat';

@Component({
  selector: 'app-chat-user-profile',
  templateUrl: './chat-user-profile.component.html',
  styleUrls: ['./chat-user-profile.component.scss'],
})
export class ChatUserProfileComponent implements OnInit {
  files: FileDto[] = [];
  currentUser?: ChatUser;
  teamMembers = new Map<string, TeamMemberProfile>();
  isCalling = false;
  unsubscriber = new Subject<void>();
  // status: UserConnectionStatus = UserConnectionStatus.OFFLINE;
  USER_STATUS_MAP = USER_STATUS_MAP;
  chat?: Chat;

  constructor(
    @Inject(DIALOG_DATA)
    public data: {
      user: ChatUser;
      chatId: string;
    },
    private chatService: ChatService,
    private chatSocketService: ChatSocketService,
    private notifier: NotifierService,
    private dialog: MatDialog,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.getFiles();
    this.currentUser = this.chatSocketService.user;
    this.teamMembers = this.chatSocketService.teamMembers;
    this.chatSocketService.showReceiverCallModal.subscribe(
      (callState: boolean) => {
        this.isCalling = callState;
      }
    );

    this.store.select(selectChatById(this.data.chatId)).subscribe((chat) => {
      this.chat = chat;
    });

    // this.store
    //   .select(selectUserConnectionById(this.user?.jobProUserId ?? ''))
    //   .pipe(takeUntil(this.unsubscriber))
    //   .subscribe((connection) => {
    //     if (connection) {
    //       this.status = connection.status;
    //     } else {
    //       this.status = UserConnectionStatus.OFFLINE;
    //     }
    //   });
  }

  get user() {
    return this.data.user;
  }

  get chatId() {
    return this.data.chatId;
  }

  get profile() {
    return this.chatSocketService.teamMembers.get(
      this.user?.jobProUserId ?? this.user?.id
    );
  }

  get currentUserProfile() {
    return this.chatSocketService.teamMembers.get(
      this.currentUser?.jobProUserId ?? ''
    );
  }

  get hasFiles() {
    return this.files.length > 0;
  }

  get isCurrentUser() {
    return this.currentUser?.jobProUserId === this.user.jobProUserId;
  }

  get status() {
    const unknown = USER_STATUS_MAP[USER_STATUSES.UNKNOWN];
    if (!this.user.status) return unknown;
    return USER_STATUS_MAP[this.user.status] ?? unknown;
  }

  getFiles() {
    this.notifier.loading.next(true);
    this.chatService
      .getChatUserFiles(this.chatId, this.user?.id ?? '')
      .subscribe({
        next: (files) => {
          this.notifier.loading.next(false);
          this.files = files.reverse();
        },
        error: (err) => {
          this.notifier.loading.next(false);
        },
      });
  }

  startVideoCall() {
    this.chatSocketService.startVideoCall(
      this.chatId,
      CHAT_CALL_TYPE.DM,
      this.chat?.jobProUserIds || [],
      this.profile?.username
    );
  }

  startAudioCall() {
    this.chatSocketService.startAudioCall(
      this.chatId,
      CHAT_CALL_TYPE.DM,
      this.chat?.jobProUserIds || [],
      this.profile?.username
    );
  }

  openCreateMeetingModal() {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.minWidth = '90vw';
    dialogConfig.maxWidth = '90vw';
    dialogConfig.panelClass = 'custom-popup-child';

    this.dialog.open(MeetingModalComponent, {
      ...dialogConfig,
      data: { members: [{ id: this.profile?.email }] },
    });
  }

  trackByIndex(index: number, file: any) {
    return index;
  }
}
