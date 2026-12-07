import {
  Component,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { Chat } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { TeamMemberProfile } from '../../../models/chat/chat-team-members.model';
import { UiStateService } from '../../../services/ui-state.service';

@Component({
  selector: 'app-floating-chat-main',
  templateUrl: './floating-chat-main.component.html',
  styleUrls: ['./floating-chat-main.component.scss'],
})
export class FloatingChatMainComponent implements OnInit, OnDestroy {
  @Output() onClose = new EventEmitter<void>();

  iconBaseUrl = 'assets/images/';
  teamMembersUserNames = new Map<string, TeamMemberProfile>();
  prevIndex = 0;
  selectedIndex = 0;
  selectedChatIndex = 0;
  selectedChat!: Chat;
  unsubscriber = new Subject<void>();
  constructor(
    private chatSocketService: ChatSocketService,
    private ui: UiStateService
  ) {}

  ngOnInit(): void {
    this.chatSocketService.teamMembers$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((teamMembersUserNames) => {
        this.teamMembersUserNames =
          teamMembersUserNames ?? this.teamMembersUserNames;
      });

    this.ui.$selectedChat
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((chat) => {
        if (chat) this.selectChat(chat);
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  selectChat(chat: Chat) {
    this.selectedChat = chat;
    this.chatSocketService.activeChatId = chat.id!;
    this.selectMenu(1);
  }

  selectMenu(index = 0) {
    this.prevIndex = this.selectedIndex;
    this.selectedIndex = index;
  }

  selectMain() {
    this.selectMenu();
    this.selectedChatIndex = 0;
  }

  startChat() {
    this.selectMenu(3);
  }

  setChatIndex(index: number) {
    this.selectedChatIndex = index;
  }

  close() {
    this.onClose.emit();
  }
}
