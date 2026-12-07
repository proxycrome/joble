import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { ChatUser } from '../../model/interfaces';
import { ChatSocketService } from '../../services/chat.socket.service';
import { Subject, takeUntil } from 'rxjs';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { environment } from 'src/environments/environments';
import { ChatActivityModel } from 'src/app/suite/features/shared/models/chat/chat-activity';
import { InviteTypes } from '../../model/activity';
import { ChatService } from 'src/app/suite/features/shared/services/chat.service';
import * as ChatActivityStore from '@store/chat-activity.store';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { CHAT_BASE_URL } from 'src/app/suite/features/shared/constants/chat';

@Component({
  selector: 'app-notice-activity',
  templateUrl: './notice-activity.component.html',
  styleUrls: ['./notice-activity.component.scss'],
})
export class NoticeActivityComponent implements OnInit, OnDestroy {
  @Input() activity!: ChatActivityModel;
  @Input() showHeader = false;

  chatName = '';
  iconBaseUrl = environment.assetsIconsBaseUrl;
  teamMembers = new Map<string, TeamMemberProfile>();
  user!: ChatUser;
  unsubscriber = new Subject<void>();
  constructor(
    private chatSocketService: ChatSocketService,
    private chatService: ChatService,
    private store: Store,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.chatSocketService.teamMembers$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members) => {
        if (members) this.teamMembers = members;
      });

    this.chatSocketService.userSubject$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        if (user) this.user = user;
      });

    if (!this.activity.isRead) {
      const update = {
        ...this.activity,
        isRead: true,
      };
      this.chatService
        .updateActivity(this.activity.id, update)
        .subscribe((response) => {
          this.store.dispatch(
            ChatActivityStore.updateChatActivity({
              update: {
                changes: update,
                id: this.activity.id,
              },
            })
          );
        });
    }
    this.setChatName();
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get senderProfile() {
    return (
      this.teamMembers.get(this.activity.sender.jobProUserId) ?? {
        username: '',
      }
    );
  }

  get isOwner() {
    return this.user.jobProUserId === this.activity.sender.jobProUserId;
  }

  get username() {
    return this.isOwner ? 'You' : this.senderProfile?.username;
  }

  get text() {
    const username = `${this.username}`;
    switch (this.activity.inviteType) {
      case InviteTypes.LEFT:
      case InviteTypes.REMOVED:
        return this.isOwner
          ? `${username} left`
          : `${username} removed you from`;
      case InviteTypes.ADDED:
      case InviteTypes.JOINED:
        return this.isOwner ? `${username} joined` : `${username} added you to`;
      default:
        return '';
    }
  }

  goto() {
    const chat = this.activity.chat;
    this.router.navigate([`${CHAT_BASE_URL}/${chat.id}`]);
  }

  setChatName() {
    const chat = this.activity.chat;
    this.chatName = this.chatSocketService.getChatName(chat);

    if (this.chatService.isCircle(chat)) {
      this.chatName = `#${this.chatName}`;
    }
  }
}
