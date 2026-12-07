import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ConnectionRequestComponent } from '../connection-request/connection-request.component';
import { MatDialogModule } from '@angular/material/dialog';
import { DialogService } from '../../services/dialog.service';
import { ChatFeedEmptyComponent } from '../chat-feed-empty/chat-feed-empty.component';
import { Chat, ChatMessageFilter } from '../../model/interfaces';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import { Store } from '@ngrx/store';
import { selectAllDirectMessagesFilterBy } from '../../../../../../../store-core/store/chat/chat.selector';
import { ChatListComponent } from '../chat-list/chat-list.component';
import { ChatSocketService } from '../../services/chat.socket.service';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    ChatFeedEmptyComponent,
    ChatListComponent,
  ],
  selector: 'app-chat-feed-direct-messages',
  templateUrl: './chat-feed-direct-messages.component.html',
  styleUrls: ['./chat-feed-direct-messages.component.scss'],
})
export class ChatFeedDirectMessagesComponent implements OnInit, OnDestroy {
  chats: Chat[] = [];
  icon = 'assets/icons/message-text.svg';
  search$ = new BehaviorSubject<string>('');
  teamMembers = new Map<string, TeamMemberProfile>();
  ChatMessageFilter = ChatMessageFilter;
  filter$ = new BehaviorSubject<ChatMessageFilter>(ChatMessageFilter.All);
  selectedFilter!: ChatMessageFilter;
  unsubscriber = new Subject<void>();
  unsubscriberChat = new Subject<void>();

  constructor(
    private chatSocketService: ChatSocketService,
    private dialog: DialogService,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.chatSocketService.teamMembers$.subscribe((members) => {
      if (members) this.teamMembers = members;
    });

    this.filter$.pipe(takeUntil(this.unsubscriber)).subscribe((filter) => {
      this.selectedFilter = filter;
      this.search$.pipe().subscribe((term) => {
        this.unsubscriberChat.next();
        this.unsubscriberChat.complete();
        this.unsubscriberChat = new Subject<void>();
        this.store
          .select(selectAllDirectMessagesFilterBy(filter))
          .pipe(takeUntil(this.unsubscriberChat))
          .subscribe((chats) => {
            if (term) {
              this.chats = chats.filter((chat: Chat) => {
                const user = chat?.jobProUserIds?.find((id) =>
                  this.teamMembers
                    .get(id)
                    ?.username?.toLowerCase()
                    ?.includes(term.toLowerCase())
                );
                return !!user;
              });
            } else {
              this.chats = chats;
            }
          });
      });
    });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
    this.unsubscriberChat.next();
    this.unsubscriberChat.complete();
  }

  get hasChat() {
    return this.chats.length > 0;
  }

  get isAllFilter() {
    return ChatMessageFilter.All === this.selectedFilter;
  }

  get isUnreadFilter() {
    return ChatMessageFilter.UnRead === this.selectedFilter;
  }

  addConnection() {
    this.dialog.open(ConnectionRequestComponent, { height: 'auto' });
  }

  search(term: string) {
    this.search$.next(term);
  }

  filterBy(option: ChatMessageFilter) {
    this.filter$.next(option);
  }
}
