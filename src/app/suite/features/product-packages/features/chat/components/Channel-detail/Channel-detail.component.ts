import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import {
  CHAT_EVENTS,
  CHAT_TYPE,
  Chat,
  ChatPayload,
  ChatUser,
  FileDto,
} from '../../model/interfaces';
import { ChatSocketService } from '../../services/chat.socket.service';
import { MessageDialogService } from 'src/app/suite/features/shared/components/message-dialog/services/message-dialog.service';
import { MessageDialogTypes } from 'src/app/suite/features/shared/components/message-dialog/models/message-dialog-enums';
import { ToastrService } from 'ngx-toastr';
import { ChatService } from 'src/app/suite/features/shared/services/chat.service';
import { NotifierService } from 'src/app/suite/features/shared/services/notifier.service';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { Store } from '@ngrx/store';
import {
  selectTeamMemberById,
  selectTeamMembersById,
} from '@store/team-member.store';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';

@Component({
  selector: 'app-Channel-detail',
  templateUrl: './Channel-detail.component.html',
  styleUrls: ['./Channel-detail.component.scss'],
})
export class ChannelDetailComponent implements OnInit {
  @Input() chat!: Chat;
  @Input() teamMembers: TeamMemberProfile[] = [];
  @Output() onExitChannel = new EventEmitter<void>();

  showNameEditField: boolean = false;
  showDescriptionField: boolean = false;
  showCreatedByField: boolean = false;
  processing: boolean = false;
  leaving = false;
  files: FileDto[] = [];
  user?: ChatUser;
  member?: TeamMemberModel;
  channelName: string = '';
  channelDescription: string = '';
  createdBy: string = '';

  constructor(
    private chatService: ChatService,
    private chatSocketService: ChatSocketService,
    private messageDialogService: MessageDialogService,
    private notifier: NotifierService,
    private toastr: ToastrService,
    private store: Store
  ) {}

  ngOnInit() {
    this.channelName = this.chat.name!;
    this.channelDescription = this.chat.description || '';
    this.createdBy = this.chat.createdBy.id!; // to be changed
    this.files = this.chat.files ?? [];
    this.getFiles();
    this.user = this.chatSocketService.user;
    this.store
      .select(selectTeamMemberById(this.user?.jobProUserId ?? ''))
      .subscribe((member) => {
        console.log('Member::', member);
        this.member = member;
      });
  }

  get canEdit() {
    const role = (this.member?.RoleName ?? '').toLowerCase();
    return (
      this.chat.createdBy.id === this.user?.id ||
      role === 'super admin' ||
      role === 'admin'
    );
  }

  getFiles() {
    this.notifier.updateLoading(true);
    // this.chatService.getChatFiles(this.chat.id ?? '').subscribe({
    //   next: (files) => {
    //     this.files = files;
    //     this.chatSocketService.updateChat({ ...this.chat, files });
    //     this.notifier.updateLoading(false);
    //   },
    //   error: ({ error }) => {
    //     const message = typeof error === 'string' ? error : error.message;
    //     this.toastr.error(message);
    //     this.notifier.updateLoading(false);
    //   },
    // });
  }

  downloadFile(file: FileDto) {
    this.chatSocketService.downloadFile(file);
  }

  onSeeAllActionClick() {}
  onEditActionClick(fieldToEdit: string) {
    switch (fieldToEdit) {
      case 'name':
        this.showNameEditField = true;
        this.showCreatedByField = false;
        this.showDescriptionField = false;
        break;
      case 'description':
        this.showNameEditField = false;
        this.showCreatedByField = false;
        this.showDescriptionField = true;
        break;
      case 'createdBy':
        this.showNameEditField = false;
        this.showCreatedByField = true;
        this.showDescriptionField = false;
        break;
    }
  }

  updateChannelDetails() {
    this.processing = true;
    const payload: ChatPayload = {
      event: CHAT_EVENTS.UPDATE_CHAT,
      data: {
        chatId: this.chat.id,
        update: {
          name: this.channelName,
          description: this.channelDescription,
        },
      },
    };
    this.chatSocketService.emitEvent(payload);
    this.chatSocketService.fromEvent().subscribe((response) => {
      if (response.error && response.event === 'UPDATE_CHAT') {
        this.toastr.error(response.error);
        this.processing = false;
        return;
      }

      if (response.event === 'UPDATE_CHAT') {
        this.processing = false;
        this.chatSocketService.updateChat({
          ...this.chat,
          description: this.channelDescription,
          name: this.channelName,
        });
      }
    });
  }

  get isCircle() {
    return this.chat.chatType === CHAT_TYPE.CIRCLE;
  }

  get chatName() {
    if (this.chat.chatType === CHAT_TYPE.CIRCLE) {
      return `${this.chat.name}`;
    }
    return this.teamMembers.map((d) => d.username).join(', ');
  }

  onLeaveChannel() {
    const lock = this.chat.isPrivate
      ? '<img src="assets/icons/lock.svg" />'
      : '';
    const message = `${lock}<strong>${
      this.isCircle ? this.chat.name : 'this Group'
    }</strong>`;
    const label = this.isCircle ? 'Circle' : 'Group';
    const body = this.chat.isPrivate
      ? `Exiting a private circle means you lose access to its messages. If you wish to return to the circle in the future, you must receive an invitation.`
      : `Are you sure you want to leave ${message}?`;

    this.messageDialogService
      .open({
        title: `Leaving ${message}?`,
        body,
        disableClose: true,
        type: MessageDialogTypes.Danger,
        actionText: { accept: `Leave ${label}`, decline: 'Cancel' },
      })
      .subscribe((response) => {
        if (response) {
          this.leaveChannel();
        }
      });
  }

  leaveChannel() {
    // const name = this.teamMembersMap
    //   .get(this.user?.jobProUserId ?? '')
    //   ?.username?.split(' ')[0];

    // let chatName = this.chat.name;
    // chatName = chatName
    //   ?.split(',')
    //   .filter((n) => n != name)
    //   .join(',')
    //   ?.trim();
    const username =
      this.teamMembers.find((d) => d.id === this.user?.jobProUserId)
        ?.username ?? '';
    const payload: ChatPayload = {
      event: CHAT_EVENTS.LEAVE_CHAT,
      data: {
        jobProUserId: this.user?.jobProUserId,
        chatId: this.chat.id,
        name: this.chatName,
        username,
      },
    };
    this.leaving = true;
    this.chatSocketService.emitEvent(payload);
    this.chatSocketService.fromEvent().subscribe((payload) => {
      if (payload.error && payload.event === CHAT_EVENTS.LEAVE_CHAT) {
        this.processing = false;
      }

      if (payload.event === CHAT_EVENTS.LEAVE_CHAT) {
        const message = this.isCircle ? 'circle' : 'group';
        this.toastr.info(`You have left the ${message}`);
        this.leaving = false;
      }
      this.onExitChannel.emit();
    });
  }

  get isGroup() {
    return this.chat.chatType === CHAT_TYPE.DM;
  }
}
