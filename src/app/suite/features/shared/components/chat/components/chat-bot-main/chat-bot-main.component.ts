import { Component } from '@angular/core';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';

@Component({
  selector: 'app-chat-bot-main',
  templateUrl: './chat-bot-main.component.html',
  styleUrls: ['./chat-bot-main.component.scss'],
})
export class ChatBotMainComponent {
  chats = new Array(20).fill(0);
}
