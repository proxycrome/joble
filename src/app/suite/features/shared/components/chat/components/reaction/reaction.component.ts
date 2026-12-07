import {
  AfterViewInit,
  Component,
  Input,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import {
  CHAT_EVENTS,
  ChatMessage,
  ChatPayload,
  ChatUser,
} from '../../../../../product-packages/features/chat/model/interfaces';
import { ChatSocketService } from '../../../../../product-packages/features/chat/services/chat.socket.service';
import { Subject, takeUntil } from 'rxjs';
import { Store } from '@ngrx/store';
import * as ChatActivityStore from '@store/chat-activity.store';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import * as ChatMessageActions from '@store/chat-message/chat-message.actions';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-reaction',
  templateUrl: './reaction.component.html',
  styleUrls: ['./reaction.component.scss'],
  standalone: true,
  imports: [NgClass, MatMenuModule],
})
export class ReactionComponent implements OnInit, OnDestroy, AfterViewInit {
  @Input() reaction: any;
  @Input() message!: ChatMessage;
  @Input() activityId?: string;
  user?: ChatUser;
  teamMembersMap = new Map<string, TeamMemberProfile>();

  @ViewChild(MatMenuTrigger) reactionDialogTrigger!: MatMenuTrigger;
  unsubscriber = new Subject<void>();

  constructor(
    private chatSocketService: ChatSocketService,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.chatSocketService.userSubject$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        if (user) this.user = user;
      });

    this.chatSocketService.teamMembers$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members) => {
        if (members) this.teamMembersMap = members;
      });
  }

  ngAfterViewInit(): void {}

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  addReactionCount() {
    const payload: ChatPayload = {
      event: CHAT_EVENTS.ADD_REACTION_TO_MESSAGE,
      data: {
        messageId: this.message.id,
        reaction: this.reaction.reaction,
        chatId: this.message.chatId,
        userId: this.user?.id,
        jobProUserId: this.user?.jobProUserId,
        activityId: this.activityId,
      },
    };
    const reactions = [...(this.message.reactions ?? [])];
    const index = reactions?.findIndex(
      (react) =>
        react.reaction == this.reaction.reaction &&
        react.userId == this.user?.id
    );

    if (index !== -1) {
      payload.event = CHAT_EVENTS.REMOVE_REACTION_FROM_MESSAGE;
      reactions.splice(index, 1);
    } else {
      reactions.push({
        jobProUserId: `${this.user?.jobProUserId}`,
        userId: `${this.user?.id}`,
        reaction: this.reaction.reaction,
      });
    }

    if (this.activityId) {
      this.store.dispatch(
        ChatActivityStore.updateChatActivityMessageReactions({
          reactions,
          activityId: this.activityId,
        })
      );
    } else {
      this.store.dispatch(
        ChatMessageActions.updateMessage({
          message: { ...this.message, reactions },
        })
      );
    }
    this.chatSocketService.emitEvent(payload);
  }

  showDialog() {
    this.reactionDialogTrigger.openMenu();
  }

  hideDialog() {
    this.reactionDialogTrigger.closeMenu();
  }

  getUserNames() {
    if (this.reaction.usernames) return this.reaction.usernames;

    const reactions = this.reactions;
    const usernames = reactions
      .filter((d) => d.reaction === this.reaction.reaction)
      .map((d) =>
        d.userId === this.user?.id
          ? 'You'
          : this.teamMembersMap.get(`${d.jobProUserId}`)?.username
      )
      .filter((d) => !!d);
    if (usernames.length > 1) {
      const username = usernames.pop();
      this.reaction.usernames = `${usernames.join(', ')} and ${username}`;
    } else {
      this.reaction.usernames = usernames.join(',');
    }
    return this.reaction.usernames;
  }

  get reactions() {
    return this.message.reactions ?? [];
  }

  get userReacted() {
    return this.reactions.find(
      (d) => d.reaction === this.reaction.reaction && d.userId === this.user?.id
    );
  }
}
