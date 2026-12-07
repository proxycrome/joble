import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { ScheduledMessageModel } from 'src/app/suite/features/shared/models/chat/message-schedule';
import { CHAT_TYPE, ChatUser } from '../../model/interfaces';
import { ChatSocketService } from '../../services/chat.socket.service';
import * as moment from 'moment';
import { ScheduleMessageService } from 'src/app/suite/features/shared/services/schedule-message.service';
import { Store } from '@ngrx/store';
import { deleteScheduledMessage } from '@store/schedule-message.store';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { selectChatById } from '../../../../../../../store-core/store/chat/chat.selector';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import {
  selectAllTeamMembers,
  selectTeamMembersInChat,
} from '@store/team-member.store';
import { CommonModule } from '@angular/common';
import { AvatarModule } from 'src/app/suite/features/shared/components/avatar/avatar.module';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';
import { ChatService } from 'src/app/suite/features/shared/services/chat.service';

@Component({
  standalone: true,
  imports: [CommonModule, AvatarModule],
  selector: 'app-scheduled-message',
  templateUrl: './scheduled-message.component.html',
  styleUrls: ['./scheduled-message.component.scss'],
})
export class ScheduledMessageComponent implements OnInit, OnDestroy {
  @Input() message!: ScheduledMessageModel;
  timeout?: any;
  teamMembers: TeamMemberProfile[] = [];
  unsubscriber = new Subject<void>();
  userUnsubscriber = new Subject<void>();
  user?: ChatUser;

  constructor(
    private chatService: ChatService,
    private chatSocketService: ChatSocketService,
    private scheduleMessageService: ScheduleMessageService,
    private store: Store
  ) {}

  ngOnInit(): void {
    if (!this.message.isRecurring) {
      const now = moment();
      const dueDate = moment(this.dueDate).subtract(1.35, 'minutes');
      const duration = dueDate.diff(now, 'milliseconds');
      this.timeout = setTimeout(() => {
        this.store.dispatch(
          deleteScheduledMessage({ id: this.message.id as string })
        );
      }, duration);
    }
    this.store
      .select(selectChatUser)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        this.user = user;
      });

    const chatId = this.message.chatId ?? '';
    this.store
      .select(selectChatById(chatId))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((chat) => {
        const users = this.chatService.normalizeUsers(chat?.users ?? []);
        const user = this.user;

        this.userUnsubscriber.next();
        this.userUnsubscriber.complete();
        this.userUnsubscriber = new Subject<void>();
        this.store
          .select(
            selectTeamMembersInChat(
              users,
              this.chatService.excludeCurrentUser(users)
            )
          )
          .pipe(takeUntil(this.userUnsubscriber))
          .subscribe((members) => {
            this.teamMembers = members;
          });
      });
  }

  ngOnDestroy(): void {
    if (this.timeout) clearInterval(this.timeout);

    this.unsubscriber.next();
    this.unsubscriber.complete();
    this.userUnsubscriber.next();
    this.userUnsubscriber.complete();
  }

  get chat() {
    return this.message.chat;
  }

  get isCircle() {
    return this.chat?.chatType === CHAT_TYPE.CIRCLE;
  }

  get isDM() {
    return this.chat?.chatType === CHAT_TYPE.DM;
  }

  get time() {
    const now = new Date();
    const time = this.message.time; //.replace('Z', '');
    return moment(
      `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()} ${time}`
    ).toDate();
  }

  get dueDate() {
    const date = moment(this.message.dueDate);
    return moment(
      `${date.year()}-${date.month() + 1}-${date.date()} ${this.message.time}`
    ).toDate();
  }

  get chatName() {
    const usernames = this.teamMembers
      .map((d) => d.username)
      .filter((d) => !!d)
      .join(', ');
    const count = 15;
    const name = this.isCircle ? this.chat?.name ?? usernames : usernames;

    return `${name.substring(0, count)}${name.length > count ? '...' : ''}`;
  }

  editMessage() {
    this.scheduleMessageService.openSchedule({
      chatId: this.message.chatId,
      scheduledMessage: this.message,
    });
  }

  // setTeamMembers() {
  //   this.teamMembers = this.chatSocketService.getTeamMembersInChat(
  //     this.chat?.id,
  //     this.chat?.users,
  //     true
  //   ).members;
  // }
}
