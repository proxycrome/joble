import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { UserService } from 'src/app/suite/features/product-packages/features/chat/services/UserService';
import { ToastrService } from 'ngx-toastr';
import {
  CHAT_EVENTS,
  CHAT_TYPE,
  Chat,
  ChatPayload,
  ChatUser,
  CreateChat,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import * as ChatActions from '@store/chat/chat.actions';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';
import { selectAllTeamMembers } from '@store/team-member.store';
import { TeamMemberModel } from '../../../../models/team/team-member.model';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.scss'],
})
export class ContactComponent implements OnInit {
  @Output() onGoBack = new EventEmitter<void>();
  @Output() onSelectChat = new EventEmitter<Chat>();

  isLoading = true;
  members: TeamMemberModel[] = [];
  memberDB: TeamMemberModel[] = [];
  jobProUserIds: string[] = [];
  processing = false;
  // usernames = [];
  // emails = [];
  user!: ChatUser;
  unsubscriber = new Subject<void>();

  constructor(
    private chatSocketService: ChatSocketService,
    private userService: UserService,
    private toastr: ToastrService,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.store
      .select(selectChatUser)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        if (user) this.user = user;
      });

    this.store.select(selectAllTeamMembers).subscribe((members: any) => {
      members = members.filter(
        (d: TeamMemberModel) => d.Id !== this.user.jobProUserId
      );
      this.members = [...members];
      this.memberDB = [...members];
    });

    this.chatSocketService
      .fromEvent()
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((response) => {
        if (response.error && response.event === CHAT_EVENTS.CREATE_CHAT) {
          this.processing = false;
          this.toastr.error(response.error);
          return;
        }

        switch (response.event) {
          case CHAT_EVENTS.CREATE_CHAT:
            const chat: Chat = response.data;
            chat.loadedMessages = [];
            this.store.dispatch(ChatActions.createChat({ chat }));
            this.onSelectChat.emit(chat);
            this.members.forEach((d) => (d.selected = false));
            this.processing = false;
            break;
        }
      });
  }

  goBack() {
    this.onGoBack.emit();
  }

  get hasContacts() {
    return this.members.length > 0;
  }

  // getCompanyMembers() {
  //   this.isLoading = true;
  //   this.chatSocketService.getTeamMembers().subscribe((members) => {
  //     this.isLoading = false;
  //     this.members = [...members];
  //     this.memberDB = [...members];
  //   });
  // }

  search(term: string) {
    if (term !== '') {
      this.members = this.memberDB.filter((e) => {
        const firstName = e.FirstName.toLowerCase();
        const lastName = e.LastName.toLowerCase();
        const fullName = `${firstName} ${lastName}`;
        const email = e.Email.toLowerCase();
        term = term.toLowerCase();

        return (
          firstName.includes(term) ||
          lastName.includes(term) ||
          fullName.includes(term) ||
          email.includes(term)
        );
      });
    } else {
      this.members = [...this.memberDB];
    }
  }

  selectMember(member: TeamMemberModel) {
    member.selected = !member.selected;
  }

  sendRequest() {
    const jobProUserIds: string[] = [];
    const usernames: string[] = [];
    const emails: string[] = [];
    const members = this.members.filter((d) => d.selected);

    if (members.length === 0) {
      this.toastr.warning('You must select at least one contact');
      return;
    }

    for (let member of members) {
      jobProUserIds.push(member.Id);
      usernames.push(`${member.LastName} ${member.FirstName}`);
      emails.push(member.Email);
    }

    this.processing = true;
    const chat: CreateChat = {
      jobProUserIds: jobProUserIds,
      createdBy: this.user.id!,
      description: '',
      chatType: CHAT_TYPE.DM,
      isPrivate: true,
      tenantId: '',
      emails,
      name: usernames.join(','),
    };
    const payload: ChatPayload = {
      event: CHAT_EVENTS.CREATE_CHAT,
      data: chat,
    };
    this.chatSocketService.emitEvent(payload);
    // emit event here
  }
}
