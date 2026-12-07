import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import {
  Chat,
  CHAT_EVENTS,
  ChatPayload,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import { selectChatById } from '@store/chat';
import { environment } from 'src/environments/environments';
import { AvatarModule } from '../../../avatar/avatar.module';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import {
  selectTeamMemberById,
  selectTeamMembersInChat,
} from '@store/team-member.store';
import { DatePipe, NgFor, NgIf, TitleCasePipe } from '@angular/common';
import { ChatService } from '../../../../services/chat.service';
import { MessageDialogService } from '../../../message-dialog/services/message-dialog.service';
import { MessageDialogTypes } from '../../../message-dialog/models/message-dialog-enums';
import * as AuthActions from '@store/auth.store';
import { UserModel } from '../../../../models/user/user.model';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { ToastrService } from 'ngx-toastr';
import { MatDialog } from '@angular/material/dialog';
import { InviteMembersComponent } from '../../modals/invite-members/invite-members.component';
import { removeFromSidebar } from '@store/chat-sidebar.store';

@Component({
  selector: 'app-chat-info',
  standalone: true,
  imports: [AvatarModule, TitleCasePipe, DatePipe, NgFor, NgIf],
  templateUrl: './chat-info.component.html',
  styleUrls: ['./chat-info.component.scss'],
})
export class ChatInfoComponent implements OnInit, OnDestroy {
  @Input({ required: true }) chatId!: string;
  public chat?: Chat;
  public chatName = '';
  public iconAssets = environment.assetsIconsBaseUrl;
  public creator?: TeamMemberProfile;
  public members: TeamMemberProfile[] = [];
  public currentUser?: UserModel | null;
  public leaving = false;
  public processing = false;
  public isCircle = false;
  public isGroup = false;
  public MAX_GROUP_MEMBERS = 10;
  public isCurrentUser = false;
  private unsubscriber = new Subject<void>();

  constructor(
    private chatService: ChatService,
    private chatSocketService: ChatSocketService,
    private messageDialogService: MessageDialogService,
    private store: Store,
    private toastr: ToastrService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.store
      .select(AuthActions.selectCurrentUser)
      .subscribe((currentUser) => {
        this.currentUser = currentUser;
      });

    this.store
      .select(selectChatById(this.chatId))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((chat) => {
        const users = this.chatService.normalizeUsers(chat?.users ?? []);
        this.chat = chat;
        this.isCurrentUser = this.chatService.isMe(users);

        if (chat && chat.createdBy) {
          this.chatName = this.chatService.chatName(
            chat,
            this.chatSocketService.getTeamMembersInChat(chat.id, chat.users)
              .members
          );
          this.isCircle = this.chatService.isCircle(chat);
          this.isGroup = this.chatService.isGroupDM(chat);
          this.store
            .select(selectTeamMemberById(chat.createdBy.jobProUserId))
            .pipe(takeUntil(this.unsubscriber))
            .subscribe((member) => {
              if (member) {
                const lastname = `${member.LastName}`.substring(0, 1);
                this.creator = {
                  id: member.Id,
                  username: `${member.FirstName ?? ''} ${
                    member.LastName ?? ''
                  }`.trim(),
                  profilePictureUrl: member.ProfilePictureUrl,
                };
              }
            });

          this.store
            .select(selectTeamMembersInChat(users, []))
            .pipe(takeUntil(this.unsubscriber))
            .subscribe((members) => (this.members = members));
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get currentUserName() {
    return `${this.currentUser?.userProfile.FirstName ?? ''} ${
      this.currentUser?.userProfile.LastName ?? ''
    }`.trim();
  }

  get canAddMember() {
    return (
      (this.isGroup && this.members.length < this.MAX_GROUP_MEMBERS) ||
      this.isCircle
    );
  }

  canRemoveOthers(member: TeamMemberProfile) {
    const role = (this.currentUser?.Role ?? '').toLowerCase();
    const isCreator = this.creator?.id === this.currentUser?.Id;
    return (
      this.currentUser?.Id !== member.id &&
      (role === 'super admin' || role === 'admin' || isCreator) &&
      this.isCircle
    );
  }

  onLeaveChannel() {
    if (!this.chat) return;
    const isCircle = this.chatService.isCircle(this.chat);
    const message = isCircle
      ? `<app-button-outline styles='{"padding": "3px"}'>#${this.chatName}</app-button-outline>`
      : 'This Group';
    const label = isCircle ? 'Circle' : 'Group';
    const alert = `Are you sure you want to leave ${message}?`;
    const body = this.chat.isPrivate
      ? `<p style="text-align: center">${alert}<br/><br/>Exiting a private circle means you lose access to its messages. If you wish to return to the circle in the future, you must receive an invitation.</p>`
      : alert;

    this.messageDialogService
      .open({
        title: `Leave ${label}`,
        body,
        disableClose: true,
        type: MessageDialogTypes.Danger,
        actionText: { accept: `Yes`, decline: 'No' },
      })
      .subscribe((response) => {
        if (response) {
          this.leaveChannel();
        }
      });
  }

  leaveChannel() {
    if (!this.chat) return;

    const isCircle = this.chatService.isCircle(this.chat);
    const username =
      this.members.find((d) => d.id === this.currentUser?.Id)?.username ?? '';
    const payload: ChatPayload = {
      event: CHAT_EVENTS.LEAVE_CHAT,
      data: {
        jobProUserId: this.currentUser?.Id,
        chatId: this.chat.id,
        name: this.chat.name,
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
        const message = isCircle ? 'circle' : 'group';
        this.toastr.info(`You have left the ${message}`);
        this.leaving = false;
        this.store.dispatch(removeFromSidebar({ id: this.chatId }));
      }
    });
  }

  invite() {
    this.dialog.open(InviteMembersComponent, {
      disableClose: false,
      panelClass: 'invite-members-dialog',
      data: { chatId: this.chatId },
    });
  }

  removeFromChatName(name: string) {
    if (this.isCircle) return this.chatName;
    const names = name.split(' ');
    const namesInChat = this.chatName.split(',');
    const index = namesInChat.findIndex((d) =>
      names.some((name) => name === d)
    );
    if (index !== -1) {
      namesInChat.splice(index, 1);
    }
    return namesInChat.join(',');
  }

  removeMember(jobProUserId: string) {
    const removedUser = this.members.find(
      (member) => member.id === jobProUserId
    );
    let name = this.removeFromChatName(removedUser?.username ?? '');

    const payload: ChatPayload = {
      event: CHAT_EVENTS.REMOVE_USER_FROM_CHAT,
      data: {
        jobProUserId: jobProUserId,
        chatId: this.chatId,
        name,
        removedUsersNames: [removedUser?.username],
        removedByUserName: this.currentUserName,
      },
    };
    this.chatSocketService.emitEvent(payload);
    this.chatSocketService.fromEvent().subscribe((payload) => {
      if (payload.event == CHAT_EVENTS.REMOVE_USER_FROM_CHAT) {
        this.toastr.info('Member removed successfuly.');
      }
    });
  }
}
