import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import {
  ChatMessage,
  ChatUser,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { ChatFormatService } from '../../../../services/chat-format.service';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { AvatarModule } from '../../../avatar/avatar.module';
import { DatePipe } from '@angular/common';
import { ChatService } from '../../../../services/chat.service';

@Component({
  selector: 'app-system-chat-message',
  templateUrl: './system-chat-message.component.html',
  styleUrls: ['./system-chat-message.component.scss'],
  standalone: true,
  imports: [AvatarModule, DatePipe],
})
export class SystemChatMessageComponent implements OnInit {
  @Input() message!: ChatMessage;
  user: ChatUser | null = null;

  constructor(
    private readonly chatFormatService: ChatFormatService,
    private readonly chatSocketService: ChatSocketService,
    private readonly chatService: ChatService
  ) {}

  ngOnInit(): void {
    this.chatSocketService.userSubject$.subscribe((user) => {
      this.user = user;
    });
    this.chatSocketService.markMessageAsRead(this.message);
  }

  get text() {
    return this.chatFormatService.getMessageText(this.message);
  }

  get date() {
    return this.message.createdAt;
  }

  get profile() {
    return (
      this.chatSocketService.teamMembers.get(
        this.chatService.getSenderJobProUserId(this.message)
      ) ?? { username: 'system', profilePictureUrl: '' }
    );
  }

  get name() {
    return this.profile?.username ?? '';
  }
}
