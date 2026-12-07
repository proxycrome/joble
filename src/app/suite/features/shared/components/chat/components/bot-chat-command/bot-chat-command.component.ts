import { Component, Input, OnInit } from '@angular/core';
import { ChatUser } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { ChatBotMessage } from 'src/app/suite/features/shared/models/chat/chat-bot';
import { ColorUtil } from 'src/app/utils/color.util';
import { ChatFormatService } from '../../../../services/chat-format.service';

@Component({
  selector: 'app-bot-chat-command',
  templateUrl: './bot-chat-command.component.html',
  styleUrls: ['./bot-chat-command.component.scss'],
})
export class BotChatCommandComponent implements OnInit {
  @Input() message!: ChatBotMessage;
  showInitial = false;
  cardColor = '#FFFFFF';
  user: ChatUser | null = null;

  constructor(
    private chatSocketService: ChatSocketService,
    private chatFormatService: ChatFormatService
  ) {}

  ngOnInit(): void {
    this.chatSocketService.userSubject$.subscribe((user) => {
      this.user = user;
    });
  }

  get color() {
    return ColorUtil.getMatchColor(this.cardColor);
  }

  get profile() {
    if (!this.user) return {};
    return this.chatSocketService.teamMembers.get(this.user?.jobProUserId);
  }

  get textMessages() {
    const messages = Array.isArray(this.message.message)
      ? this.message.message
      : [this.message.message];

    return messages.map((d) =>
      this.chatFormatService.getMessageText({
        chatId: '',
        text: d.text,
      })
    );
  }
}
