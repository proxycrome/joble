import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { UtilityService } from 'src/app/suite/features/shared/services/utility.service';
import { UserService } from '../../services/UserService';
import { ConnectionRequestComponent } from '../connection-request/connection-request.component';
import { ChatSocketService } from '../../services/chat.socket.service';
import {
  CHAT_EVENTS,
  CHAT_TYPE,
  Chat,
  ChatPayload,
} from '../../model/interfaces';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';
import { Store } from '@ngrx/store';
import { selectAllTeamMembers } from '@store/team-member.store';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';

@Component({
  selector: 'app-invite-to-channel',
  templateUrl: './invite-to-channel.component.html',
  styleUrls: ['./invite-to-channel.component.scss'],
})
export class InviteToChannelComponent implements OnInit {
  users: any = [];
  teamMembers: TeamMemberModel[] = [];
  searchResult: TeamMemberModel[] = [];
  user!: any;
  selected!: any[];
  isProcessing = false;
  isLoading = false;
  usernames: string[] = [];
  chat!: Chat;
  teamMembersMap = new Map<string, TeamMemberProfile>();
  membersDB: TeamMemberModel[] = [];

  constructor(
    private dialogRef: MatDialogRef<ConnectionRequestComponent>,
    @Inject(MAT_DIALOG_DATA)
    public data: {
      chat: Chat;
    },
    private utilService: UtilityService,
    private userService: UserService,
    private chatSocketService: ChatSocketService,
    private toastr: ToastrService,
    private store: Store
  ) {}

  ngOnInit() {
    this.store.select(selectChatUser).subscribe((user) => (this.user = user));
    this.chat = this.data.chat;
    this.teamMembersMap = this.chatSocketService.teamMembers;

    const users = this.chat.users ?? [];
    if (this.chat.chatType == CHAT_TYPE.DM) {
      this.usernames =
        users
          .map((d) => {
            return this.teamMembersMap.get(d.jobProUserId)?.username ?? '';
          })
          ?.filter((d) => !!d)! || [];
    }

    this.store.select(selectAllTeamMembers).subscribe((members) => {
      members = members.filter((d) => {
        return !users.find((user) => user.jobProUserId === d.Id);
      });
      this.teamMembers = members;
      this.membersDB = [...this.teamMembers];
    });
  }

  get isCircle() {
    return this.chat.chatType === CHAT_TYPE.CIRCLE;
  }

  get chatName() {
    return this.isCircle ? this.chat.name : this.usernames.join(',').trim();
  }

  get sender() {
    return (
      this.teamMembersMap.get(this.user.jobProUserId) ?? {
        username: '',
      }
    );
  }

  sendInvite(user: any) {
    this.userService
      .addToChat(user.id, this.chat.id!)
      .subscribe((result) => {
        this.utilService.showSnackbar(result.message);
      })
      .unsubscribe();
  }

  close() {
    this.dialogRef.close();
  }

  submit() {
    this.isProcessing = true;
    const jobProUserIds: string[] = [];
    const emails: string[] = [];
    const usernames: string[] = [];

    for (let i = 0; i < this.selected.length; i++) {
      jobProUserIds.push(this.selected[i].Id);
      const { FirstName, LastName, Email } = this.selected[i];
      const username: string = FirstName ?? LastName;
      if (username) usernames.push(username.trim());
      if (Email) emails.push(Email.trim());
    }

    const payload: ChatPayload = {
      event: CHAT_EVENTS.ADD_USERS_TO_CHAT,
      data: {
        chatId: this.chat.id,
        jobProUserIds,
        emails,
        name: this.chatName,
        addedUsersNames: usernames,
        addedByUserName: this.sender.username,
      },
      error: null,
    };

    this.chatSocketService.emitEvent(payload);
    this.chatSocketService.fromEvent().subscribe((payload) => {
      if (payload.event == CHAT_EVENTS.ADD_USERS_TO_CHAT) {
        this.toastr.info('User has been added to circle successfully');
        this.isProcessing = false;
        this.selected = [];
        jobProUserIds.forEach((id) => {
          const index = this.teamMembers.findIndex((d) => d.Id === id);
          if (index !== -1) {
            this.teamMembers.splice(index, 1);
            this.membersDB.splice(index, 1);
          }
        });
      }
    });
  }

  getInitials({ FirstName, LastName }: TeamMemberModel) {
    const first = (FirstName ?? '').substring(0, 1);
    const last = (LastName ?? '').substring(0, 1);
    return `${first}${last}`;
  }

  searchMembers(term: string) {
    if (term !== '') {
      this.teamMembers = this.membersDB.filter(
        ({ FirstName, LastName, Email }) => {
          FirstName = FirstName ?? '';
          LastName = LastName ?? '';
          Email = Email ?? '';

          return (
            FirstName.toLowerCase().includes(term.toLowerCase()) ||
            LastName.toLowerCase().includes(term.toLowerCase()) ||
            Email.toLowerCase().includes(term.toLowerCase())
          );
        }
      );
    } else {
      this.teamMembers = [...this.membersDB];
    }
  }

  getName(member: TeamMemberModel) {
    return `${member.FirstName ?? ''} ${member.LastName ?? ''}`.trim();
  }
}
