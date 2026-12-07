import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Chat } from '../../model/interfaces';
import { ChatSocketService } from '../../services/chat.socket.service';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ChatItemComponent } from '../chat-item/chat-item.component';
import { environment } from 'src/environments/environments';

@Component({
  standalone: true,
  imports: [CommonModule, MatIconModule, ChatItemComponent],
  selector: 'app-chat-list',
  templateUrl: './chat-list.component.html',
  styleUrls: ['./chat-list.component.scss'],
})
export class ChatListComponent {
  @Input() chats: Chat[] = [];
  @Input() activeChatId!: string;
  @Output() select = new EventEmitter<string>();
  more = false;
  MAX_SIZE = 5;
  iconAssets = environment.assetsIconsBaseUrl;

  constructor(private chatSocketService: ChatSocketService) {}

  onSelect(chatId: string) {
    this.select.emit(chatId);
  }

  // getTeamMembers(chat: Chat) {
  //   return this.chatSocketService.getTeamMembersInChat(chat.id, chat.users)
  //     .members;
  // }

  toggleMore() {
    this.more = !this.more;
  }

  trackBy(index: number, chat: Chat) {
    return chat.id ?? index;
  }

  get canShowMore() {
    return this.chats.length > this.MAX_SIZE;
  }

  get size() {
    return this.more ? this.chats.length : this.MAX_SIZE;
  }

  get label() {
    return this.more ? 'less' : 'more';
  }
}
