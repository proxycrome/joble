import {
  Component,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { Store } from '@ngrx/store';
import {
  CHAT_TYPE,
  Chat,
  ChatUser,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import {
  selectAllChatSortedByLastMessageTimestamp,
  selectAllChats,
} from '@store/chat/chat.selector';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-chats',
  templateUrl: './chats.component.html',
  styleUrls: ['./chats.component.scss'],
})
export class ChatsComponent implements OnInit, OnDestroy {
  @Output() onSelectChat = new EventEmitter<Chat>();
  @Output() onNewChat = new EventEmitter<void>();

  chatDB: Chat[] = [];
  chats: Chat[] = [];
  teamMembersMap = new Map<string, TeamMemberProfile>();
  unsubscriber = new Subject<void>();
  user!: ChatUser;

  constructor(
    private chatSocketService: ChatSocketService,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.store
      .select(selectAllChatSortedByLastMessageTimestamp)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((chats) => {
        this.chatDB = chats;
        this.chats = [...chats];
      });

    // this.chatSocketService.teamMembers$
    //   .pipe(takeUntil(this.unsubscriber))
    //   .subscribe((members) => {
    //     if (members) {
    //       this.teamMembersMap = members;
    //     }
    //   });

    this.chatSocketService.userSubject$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        if (user) this.user = user;
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  selectChat(chat: Chat) {
    this.onSelectChat.emit(chat);
  }

  search(term: string) {
    if (term) {
      term = term.toLowerCase();
      this.chats = this.chatDB.filter((chat) => {
        if (chat.chatType === CHAT_TYPE.CIRCLE) {
          const title = (chat.name ?? '').toLowerCase();
          return title.includes(term);
        } else {
          const user = chat?.jobProUserIds?.find(
            (d) =>
              this.user.jobProUserId !== d &&
              this.teamMembersMap
                .get(d)
                ?.username?.toLowerCase()
                ?.includes(term)
          );

          const name = (chat.name ?? '').toLowerCase();
          return !!user || name.includes(term);
        }
      });
    } else {
      this.chats = [...this.chatDB];
    }
  }

  startChat() {
    this.onNewChat.emit();
  }

  trackByChatId(index: number, chat: Chat) {
    return chat.id;
  }

  getTeamMembers(chat: Chat) {
    return this.chatSocketService.getTeamMembersInChat(chat.id, chat.users)
      .members;
  }
}
