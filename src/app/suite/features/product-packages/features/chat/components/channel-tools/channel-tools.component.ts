import { Component, Inject, Input, OnDestroy, OnInit } from '@angular/core';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { InviteToChannelComponent } from '../invite-to-channel/invite-to-channel.component';
import { BaseUrlService } from 'src/app/suite/features/shared/services/base-url.service';
import { TeamMembersDTO } from 'src/app/suite/features/shared/dto/team-members.dto';
import { ChatSocketService } from '../../services/chat.socket.service';
import { CHAT_TYPE, Chat, ChatUser } from '../../model/interfaces';
import { CircleMembers } from 'src/app/suite/features/shared/models/chat/circle-members.model';
import { Store } from '@ngrx/store';
import { selectChatById } from '../../../../../../../store-core/store/chat/chat.selector';
import { Subject, takeUntil } from 'rxjs';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';
import { selectTeamMembersInChat } from '@store/team-member.store';

@Component({
  selector: 'app-channel-tools',
  templateUrl: './channel-tools.component.html',
  styleUrls: ['./channel-tools.component.scss'],
})
export class ChannelToolsComponent implements OnInit, OnDestroy {
  chat!: Chat;
  activeTab: string = '';
  members: CircleMembers[] = [];
  tabs = [
    { title: 'About', icon: '' },
    { title: 'Members', icon: 'assets/icons/members.png' },
    { title: 'Settings', icon: 'assets/icons/setting-2-black.png' },
  ];
  teamMembersMap = new Map<
    string,
    { username: string; profilePictureUrl: string }
  >();
  teamMembers: TeamMemberProfile[] = [];
  user?: ChatUser;
  unsubscriber = new Subject<void>();

  constructor(
    private dialog: MatDialog,
    private dialogRef: MatDialogRef<ChannelToolsComponent>,
    private chatSocketService: ChatSocketService,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.chat = this.data.chat;
    // this.teamMembersMap = this.data.teamMembersMap;
    this.toggleTab(this.data.activeTab);
    this.store
      .select(selectChatById(this.data.chat.id))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((chat) => {
        if (chat) {
          this.chat = chat;
        }
      });

    this.store
      .select(selectChatUser)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        this.user = user;
      });

    this.store
      .select(selectTeamMembersInChat(this.chat.users ?? [], [this.user!]))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members) => {
        this.teamMembers = members;
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  close() {
    // this.getMembers();
    this.dialogRef.close();
  }

  toggleTab(activeTab: string) {
    this.activeTab = activeTab;
  }

  invitePeople() {
    this.dialog
      .open(InviteToChannelComponent, { data: { chat: this.chat } })
      .afterClosed()
      .subscribe((chat) => {
        if (chat) {
          this.chat = chat;
        }
      });
  }

  onExitChannel() {
    this.dialogRef.close();
  }

  get isCircle() {
    return this.chat.chatType === CHAT_TYPE.CIRCLE;
  }

  // get teamMembers() {
  //   return this.chatSocketService.getTeamMembersInChat(
  //     this.chat.id,
  //     this.chat.users
  //   ).members;
  // }

  get chatName() {
    let usernames = this.teamMembers.map((d) => d.username).join(', ');

    if (this.isCircle) {
      usernames = this.chat.name ?? usernames;
    }
    return usernames;
  }
}
