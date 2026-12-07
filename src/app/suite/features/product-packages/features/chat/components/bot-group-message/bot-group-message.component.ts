import { Component, Input } from '@angular/core';
import { ChatBotMessage } from 'src/app/suite/features/shared/models/chat/chat-bot';

@Component({
  selector: 'app-bot-group-message',
  templateUrl: './bot-group-message.component.html',
  styleUrls: ['./bot-group-message.component.scss'],
})
export class BotGroupMessageComponent {
  @Input() message!: ChatBotMessage;
}
