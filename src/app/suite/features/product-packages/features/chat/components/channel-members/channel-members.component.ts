import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CircleMembers } from 'src/app/suite/features/shared/models/chat/circle-members.model';
import { BaseUrlService } from 'src/app/suite/features/shared/services/base-url.service';
import { ChatSocketService } from '../../services/chat.socket.service';
import {
  CHAT_EVENTS,
  Chat,
  ChatPayload,
  CHAT_TYPE,
  ChatUser,
} from '../../model/interfaces';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { Store } from '@ngrx/store';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import { selectTeamMembersInChat } from '@store/team-member.store';
import { selectChatById } from '@store/chat/chat.selector';

@Component({
  selector: 'app-channel-members-v2',
  templateUrl: './channel-members.component.html',
  styleUrls: ['./channel-members.component.scss'],
})
export class ChannelMembersComponent implements OnInit {
  @Output() inviteMember = new EventEmitter();
  @Input() chat!: Chat;
  @Input() teamMembers: TeamMemberProfile[] = [];

  members: {
    jobProUserId: string;
    username: string;
    profilePictureUrl: string;
    email: string;
  }[] = [];
  membersRecord: {
    jobProUserId: string;
    username: string;
    profilePictureUrl: string;
    email: string;
  }[] = [];
  // teamMembers!: {
  //   jobProUserId: string;
  //   username: string;
  //   profilePictureUrl: string;
  //   email: string;
  // }[];
  search$ = new BehaviorSubject('');
  usernames = [];
  user?: ChatUser;
  unsubscriber = new Subject();

  constructor(
    private chatSocketService: ChatSocketService,
    private toastr: ToastrService,
    private store: Store
  ) {}

  ngOnInit() {
    this.chatSocketService.fromEvent().subscribe((payload) => {
      if (payload.event == CHAT_EVENTS.ADD_USERS_TO_CHAT) {
        this.chat = payload.data;
        // this.chat.jobProUserIds.forEach((id) => {
        //   const found = this.teamMembers.find((m) => m.jobProUserId == id);
        //   const exist = this.members.find((a) => a.jobProUserId == id);
        //   if (found && !exist) this.members.push(found);
        // });
      }
    });
    // this.getRoomMembers();
    // Convert map to flattened array
    // this.teamMembers = Array.from(this.teamMembers.entries()).map(
    //   ([key, value]) => {
    //     return {
    //       jobProUserId: key,
    //       username: value.username!,
    //       profilePictureUrl: value.profilePictureUrl!,
    //       email: value.email!,
    //     };
    //   }
    // );

    // this.chat.jobProUserIds.forEach((id) => {
    //   const found = this.teamMembers.find((m) => m.jobProUserId == id);
    //   if (found) this.members.push(found);
    // });

    this.store
      .select(selectChatUser)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        this.user = user;
      });

    this.search$.pipe(takeUntil(this.unsubscriber)).subscribe((term) => {
      this.store
        .select(selectChatById(this.chat.id!))
        .pipe(takeUntil(this.unsubscriber))
        .subscribe((chat) => {
          if (chat) {
            this.store
              .select(selectTeamMembersInChat(chat.users ?? [], [this.user!]))
              .pipe(takeUntil(this.unsubscriber))
              .subscribe((members) => {
                this.teamMembers = members.filter((d) => {
                  const username = (d.username ?? '').toLowerCase();
                  return username.includes(term.toLowerCase());
                });
              });
          }
        });
    });
  }

  get isCircle() {
    return this.chat.chatType === CHAT_TYPE.CIRCLE;
  }

  get chatName() {
    return this.isCircle
      ? this.chat.name ?? ''
      : this.usernames.join(',').trim();
  }

  get sender() {
    return (
      this.teamMembers.find((d) => d.id === this.user?.jobProUserId) ?? {
        username: '',
      }
    );
  }

  getMemberById(id: string) {
    return this.teamMembers.find((d) => d.id === id) ?? { username: '' };
  }

  addMember() {
    this.inviteMember.emit();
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
    const removedUser = this.getMemberById(jobProUserId);
    let name = this.removeFromChatName(removedUser.username ?? '');

    const payload: ChatPayload = {
      event: CHAT_EVENTS.REMOVE_USER_FROM_CHAT,
      data: {
        jobProUserId: jobProUserId,
        chatId: this.chat.id,
        name,
        removedUsersNames: [removedUser.username],
        removedByUserName: this.sender.username,
      },
    };
    this.chatSocketService.emitEvent(payload);
    this.chatSocketService.fromEvent().subscribe((payload) => {
      if (payload.event == CHAT_EVENTS.REMOVE_USER_FROM_CHAT) {
        this.toastr.info('Member removed successfuly.');
        this.members = this.members.filter(
          (m) => m.jobProUserId != jobProUserId
        );
        const index = this.membersRecord.findIndex(
          (d) => d.jobProUserId === jobProUserId
        );
        if (index !== -1) this.membersRecord.splice(index, 1);
      }
    });
  }
  imageUrl: string = 'assets/Images/avatar-2.jpg';

  handleImageError() {
    this.imageUrl = 'assets/Images/avatar-2.jpg';
  }

  searchMembers(term: string) {
    // if (param !== '') {
    //   this.members = this.membersRecord.filter(
    //     (e) => e.username.toLowerCase().includes(param.toLowerCase())
    //     // e.email.toLowerCase().includes(param.toLowerCase())
    //   );
    // } else {
    //   // this.getRoomMembers();
    //   this.members = [...this.membersRecord];
    // }
    this.search$.next(term);
  }

  isCreator(jobProUserId: string) {
    return this.chat.createdBy.jobProUserId === jobProUserId;
  }

  get isGroup() {
    return this.chat.chatType === CHAT_TYPE.DM;
  }
}
