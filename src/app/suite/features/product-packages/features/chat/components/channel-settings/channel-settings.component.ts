import { Component, Input, OnInit } from '@angular/core';
import { UserService } from '../../services/UserService';
import { ChatSocketService } from '../../services/chat.socket.service';
import { CHAT_EVENTS, Chat, ChatPayload } from '../../model/interfaces';
import { ToastrService } from 'ngx-toastr';
import { MessageDialogService } from 'src/app/suite/features/shared/components/message-dialog/services/message-dialog.service';
import { MessageDialogTypes } from 'src/app/suite/features/shared/components/message-dialog/models/message-dialog-enums';
import { ChatService } from 'src/app/suite/features/shared/services/chat.service';
import { MatDialogRef } from '@angular/material/dialog';
import { Store } from '@ngrx/store';
import { selectTeamMemberById } from '@store/team-member.store';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';

@Component({
  selector: 'app-channel-settings-v2',
  templateUrl: './channel-settings.component.html',
  styleUrls: ['./channel-settings.component.css'],
})
export class ChannelSettingsComponent implements OnInit {
  @Input() chat!: Chat;
  user!: any;
  member?: TeamMemberModel;
  processing = false;
  isPrivate = false;
  isAllowNotifications = false;
  isArchived = false;

  constructor(
    private chatService: ChatService,
    private chatSocketService: ChatSocketService,
    private dialogRef: MatDialogRef<ChannelSettingsComponent>,
    private messageDialogService: MessageDialogService,
    private toastr: ToastrService,
    private store: Store
  ) {
    this.chatSocketService.userSubject$.subscribe({
      next: (user) => {
        this.user = user;
      },
    });
  }

  ngOnInit() {
    this.isPrivate = this.chat.isPrivate ?? false;
    this.isAllowNotifications = this.chat.allowNotifications ?? false;
    this.isArchived = this.chat.isArchived ?? false;
    this.user = this.chatSocketService.user;
    this.store
      .select(selectTeamMemberById(this.user?.jobProUserId ?? ''))
      .subscribe((member) => {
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

  makeChatPrivate() {
    this.isPrivate = !this.isPrivate;
    this.save({ isPrivate: this.isPrivate });
  }

  allowNotifications() {
    this.isAllowNotifications = !this.isAllowNotifications;
    this.save({ allowNotifications: this.isAllowNotifications });
  }

  save(update: any) {
    if (this.canEdit) {
      const payload: ChatPayload = {
        event: CHAT_EVENTS.UPDATE_CHAT,
        data: {
          chatId: this.chat.id,
          update,
        },
      };

      this.chatSocketService.emitEvent(payload);
      this.chatSocketService.fromEvent().subscribe((response) => {
        if (response.error && response.event === 'UPDATE_CHAT') {
          this.toastr.error(response.error);
          return;
        }

        if (response.event === 'UPDATE_CHAT') {
          this.processing = false;
          this.chatSocketService.updateChat({
            ...this.chat,
            ...update,
          });
        }
      });
    }
  }

  onArchive() {
    if (this.processing) return;
    if (this.chat.createdBy.id === this.user.id) {
      const name = this.chat.name;
      const body = `Are you sure you want to archive <strong>${name}</strong> circle?`;

      this.messageDialogService
        .open({
          title: `Archive ${this.chat.name}`,
          body,
          disableClose: true,
          type: MessageDialogTypes.Danger,
          actionText: { accept: `Archive ${name}`, decline: 'Cancel' },
        })
        .subscribe((response) => {
          if (response) {
            this.archive();
          }
        });
    }
  }

  get isOwner() {
    return this.chat.createdBy.jobProUserId === this.user.jobProUserId;
  }

  archive() {
    this.processing = true;
    this.chatService.archiveChat(this.chat.id ?? '').subscribe({
      next: ({ message }) => {
        this.processing = false;
        this.toastr.info(message);
        this.isArchived = true;
        this.chatSocketService.updateChat({
          ...this.chat,
          isArchived: this.isArchived,
        });
      },
      error: ({ error }) => {
        const message = typeof error === 'string' ? error : error.message;
        this.toastr.error(message);
        this.processing = false;
      },
    });
  }

  unArchive() {
    if (this.processing) return;
    this.processing = true;
    this.chatService.unArchiveChat(this.chat.id ?? '').subscribe({
      next: ({ message }) => {
        this.toastr.info(message);
        this.processing = false;
        this.isArchived = false;
        this.chatSocketService.updateChat({
          ...this.chat,
          isArchived: this.isArchived,
        });
      },
      error: ({ error }) => {
        const message = typeof error === 'string' ? error : error.message;
        this.toastr.error(message);
        this.processing = false;
      },
    });
  }
}
