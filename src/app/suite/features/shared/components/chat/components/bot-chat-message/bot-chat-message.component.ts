import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { ColorUtil } from 'src/app/utils/color.util';
import {
  CHAT_BOT_ACTIONS,
  CHAT_BOT_EVENTS,
  ChatBotAction,
  ChatBotActionMeeting,
  ChatBotActionTodo,
  ChatBotMessage,
} from 'src/app/suite/features/shared/models/chat/chat-bot';
import { Subject, takeUntil } from 'rxjs';
import { Store } from '@ngrx/store';
import * as AiStore from '@store/ai-avatar.store';
import { ChatFormatService } from '../../../../services/chat-format.service';

const defaultProfile = {
  username: 'Britney',
  profilePictureUrl: 'assets/images/chat_bot_avatar.png',
};
@Component({
  selector: 'app-bot-chat-message',
  templateUrl: './bot-chat-message.component.html',
  styleUrls: ['./bot-chat-message.component.scss'],
})
export class BotChatMessageComponent implements OnInit, OnDestroy {
  @Input() message!: ChatBotMessage;
  showInitial = false;
  cardColor = '#171717';
  CHAT_BOT_EVENTS = CHAT_BOT_EVENTS;
  CHAT_BOT_ACTIONS = CHAT_BOT_ACTIONS;
  profile: { username: string; profilePictureUrl?: string } = defaultProfile;
  unsubscriber = new Subject<void>();

  constructor(
    private chatFormatService: ChatFormatService,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.store
      .select(AiStore.selectAvatar)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((avatar) => {
        if (avatar) {
          this.profile.profilePictureUrl =
            avatar.image_url ?? defaultProfile.profilePictureUrl;
          this.profile.username = avatar.name ?? defaultProfile.username;
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get initial() {
    return '';
  }

  get color() {
    return ColorUtil.getMatchColor(this.cardColor);
  }

  get textMessages() {
    const messages = Array.isArray(this.message.message)
      ? this.message.message
      : [this.message.message];
    return messages.map((d) =>
      this.chatFormatService.getMessageText({
        chatId: '',
        text: this.chatFormatService.markDownText(d.text),
      })
    );
  }

  get actions() {
    return this.message.event.actions ?? [];
  }

  get isEventResponse() {
    return (
      this.message.event &&
      this.message.event.name === CHAT_BOT_EVENTS.ACTION_RESPONSE
    );
  }

  trackBy(index: number) {
    return index;
  }

  getInput(action: ChatBotAction): any {
    switch (action.toolUse.name) {
      case CHAT_BOT_ACTIONS.CREATE_MEETING:
        return action.toolUse.input as ChatBotActionMeeting;
      case CHAT_BOT_ACTIONS.CREATE_TODO:
        return action.toolUse.input as ChatBotActionTodo;
    }
  }
}
