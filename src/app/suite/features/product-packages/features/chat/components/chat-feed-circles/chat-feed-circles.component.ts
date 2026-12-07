import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ChatListComponent } from '../chat-list/chat-list.component';
import { ChatSocketService } from '../../services/chat.socket.service';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { MatDialogModule } from '@angular/material/dialog';
import { DialogService } from '../../services/dialog.service';
import { ChatFeedEmptyComponent } from '../chat-feed-empty/chat-feed-empty.component';
import { Store } from '@ngrx/store';
import { Chat, ChatMessageFilter } from '../../model/interfaces';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import { selectAllCirclesFilterBy } from '../../../../../../../store-core/store/chat/chat.selector';
import { CreateChannelComponent } from 'src/app/suite/features/shared/components/chat/modals/create-channel/create-channel.component';
import * as AuthActions from '@store/auth.store';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    ChatFeedEmptyComponent,
    ChatListComponent,
  ],
  selector: 'app-chat-feed-circles',
  templateUrl: './chat-feed-circles.component.html',
  styleUrls: ['./chat-feed-circles.component.scss'],
})
export class ChatFeedCirclesComponent implements OnInit, OnDestroy {
  chats: Chat[] = [];
  icon = 'assets/icons/message-text.svg';
  search$ = new BehaviorSubject<string>('');
  teamMembers = new Map<string, TeamMemberProfile>();
  ChatMessageFilter = ChatMessageFilter;
  currentUser?: UserModel | null;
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
    this.store
      .select(AuthActions.selectCurrentUser)
      .subscribe((currentUser) => {
        this.currentUser = currentUser;
      });

    this.chatSocketService.teamMembers$.subscribe((members) => {
      if (members) this.teamMembers = members;
    });

    this.filter$.pipe(takeUntil(this.unsubscriber)).subscribe((filter) => {
      this.selectedFilter = filter;
      this.unsubscriberChat.next();
      this.unsubscriberChat.complete();
      this.unsubscriberChat = new Subject<void>();
      this.store
        .select(selectAllCirclesFilterBy(filter, this.currentUser?.Id!))
        .pipe(takeUntil(this.unsubscriberChat))
        .subscribe((chats) => {
          this.chats = chats;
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

  createCircle() {
    this.dialog.open(CreateChannelComponent, {
      height: 'auto',
      width: '500px',
    });
  }

  filterBy(option: ChatMessageFilter) {
    this.filter$.next(option);
  }
}
