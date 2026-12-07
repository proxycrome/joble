import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { ChatSocketService } from '../../services/chat.socket.service';
import { Subject, takeUntil } from 'rxjs';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { environment } from 'src/environments/environments';
import { ChatActivityModel } from 'src/app/suite/features/shared/models/chat/chat-activity';
import { ChatFormatService } from 'src/app/suite/features/shared/services/chat-format.service';
import { ChatService } from 'src/app/suite/features/shared/services/chat.service';
import * as ChatActivityStore from '@store/chat-activity.store';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { CHAT_BASE_URL } from 'src/app/suite/features/shared/constants/chat';
import {
  Chat,
  CHAT_EVENTS,
  ChatPayload,
  ChatUser,
  Reaction,
} from '../../model/interfaces';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';
import { selectChatById } from '@store/chat';
import { EmojiClickEventDetail } from 'emoji-picker-element/shared';

@Component({
  selector: 'app-mention-activity',
  templateUrl: './mention-activity.component.html',
  styleUrls: ['./mention-activity.component.scss'],
})
export class MentionActivityComponent implements OnInit, OnChanges, OnDestroy {
  @Input() activity!: ChatActivityModel;
  @Input() showHeader = false;
  @Output() onReply = new EventEmitter<ChatActivityModel>();

  iconBaseUrl = environment.assetsIconsBaseUrl;
  teamMembers = new Map<string, TeamMemberProfile>();
  chatName = 'NA';
  isCircle = false;
  isGroup = false;
  isDM = false;
  labelText = '';
  groupedReactions: { reaction: string; count: number }[] = [];
  user?: ChatUser;
  userProfile?: TeamMemberProfile = { username: 'NA' };
  unsubscriber = new Subject<void>();

  constructor(
    private chatService: ChatService,
    private chatSocketService: ChatSocketService,
    private chatFormatService: ChatFormatService,
    private router: Router,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.chatSocketService.teamMembers$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members) => {
        if (members) this.teamMembers = members;
        if (this.user) {
          this.userProfile = this.teamMembers.get(this.user.id!);
        }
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

    this.store.select(selectChatUser).subscribe((user) => {
      this.user = user;
      if (user) {
        this.userProfile = this.teamMembers.get(user.id!);
      }
    });
    const chat = this.activity.chat;
    this.isCircle = this.chatService.isCircle(chat);
    this.isGroup = this.chatService.isGroupDM(chat);
    this.isDM = this.chatService.isDM(chat);
    this.setChatName();
    this.setLabelText();
    this.groupReactions();
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.groupReactions();
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get senderProfile() {
    if (!this.activity.sender) {
      return {
        username: 'NA',
      };
    }

    return (
      this.teamMembers.get(this.activity.sender.jobProUserId) ?? {
        username: '',
      }
    );
  }

  get text() {
    return this.chatFormatService.getMessageText(this.activity.message);
  }

  reply() {
    this.onReply.emit(this.activity);
    this.router.navigate([`${CHAT_BASE_URL}/${this.activity.chat.id}`], {
      fragment: this.activity.message.id,
    });
  }

  setChatName() {
    const chat = this.activity.chat;
    this.chatName = this.chatSocketService.getChatName(chat);

    if (this.chatService.isCircle(chat)) {
      this.chatName = `#${this.chatName}`;
    }
  }

  setLabelText() {
    const chat = this.activity.chat;

    if (this.chatService.isCircle(chat)) {
      this.labelText = `Circle`;
    }

    if (this.chatService.isGroupDM(chat)) {
      this.labelText = `Group`;
    }
  }

  groupReactions(): void {
    const reactionMap = new Map<string, number>();

    (this.activity.message.reactions ?? []).forEach((reaction: Reaction) => {
      const reactionValue = reaction.reaction;

      if (reactionMap.has(reactionValue)) {
        reactionMap.set(
          reactionValue,
          (reactionMap.get(reactionValue) ?? 0) + 1
        );
      } else {
        reactionMap.set(reactionValue, 1);
      }
    });

    this.groupedReactions = Array.from(reactionMap.entries()).map(
      ([reaction, count]) => ({ reaction, count })
    );
  }

  handleEmojiSelection(event: EmojiClickEventDetail) {
    const emoji = event.unicode ?? '';
    const payload: ChatPayload = {
      event: CHAT_EVENTS.ADD_REACTION_TO_MESSAGE,
      data: {
        chatId: this.activity.chat.id,
        messageId: this.activity.message.id,
        reaction: emoji,
        userId: this.user?.id,
        activityId: this.activity.id,
      },
    };
    const reactions: {
      userId: string;
      jobProUserId: string;
      reaction: string;
    }[] = [...(this.activity.message.reactions ?? [])];

    const index = reactions.findIndex(
      (d) => d.reaction === emoji && d.jobProUserId === this.user?.jobProUserId
    );
    if (index !== -1) {
      reactions.splice(index, 1);
      payload.event = CHAT_EVENTS.REMOVE_REACTION_FROM_MESSAGE;
    } else {
      reactions.push({
        jobProUserId: this.user?.jobProUserId!,
        reaction: event.unicode ?? '',
        userId: `${this.user?.id}`,
      });
    }

    this.store.dispatch(
      ChatActivityStore.updateChatActivityMessageReactions({
        reactions,
        activityId: this.activity.id,
      })
    );
    this.chatSocketService.emitEvent(payload);
  }

  goto() {
    const chat = this.activity.chat;
    this.router.navigate([`${CHAT_BASE_URL}/${chat.id}`], {
      queryParams: { messageId: this.activity.message.id! },
    });
  }
}
