import { Component, EventEmitter, Output } from '@angular/core';
import { Store } from '@ngrx/store';
import { Subject, takeUntil } from 'rxjs';
import {
  Chat,
  ChatUser,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { selectCircleChats } from '@store/chat/chat.selector';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import { MatDialog } from '@angular/material/dialog';
import { CreateChannelComponent } from 'src/app/suite/features/shared/components/chat/modals/create-channel/create-channel.component';
import * as ChatActions from '@store/chat/chat.actions';

@Component({
  selector: 'app-chat-circle',
  templateUrl: './chat-circle.component.html',
  styleUrls: ['./chat-circle.component.scss'],
})
export class ChatCircleComponent {
  @Output() onSelectChat = new EventEmitter<Chat>();
  @Output() onNewChat = new EventEmitter<void>();

  chats: Chat[] = [];
  chatDB: Chat[] = [];
  teamMembersMap = new Map<string, TeamMemberProfile>();
  unsubscriber = new Subject<void>();
  user!: ChatUser;

  constructor(
    private chatSocketService: ChatSocketService,
    private dialog: MatDialog,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.store
      .select(selectCircleChats)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((chats) => {
        this.chats = chats;
        this.chatDB = [...chats];
      });

    this.chatSocketService.userSubject$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        if (user) this.user = user;
      });

    this.chatSocketService.teamMembers$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members) => {
        if (members) {
          this.teamMembersMap = members;
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  selectChat(chat: Chat) {
    this.onSelectChat.emit(chat);
  }

  createCircle() {
    this.dialog
      .open(CreateChannelComponent, {
        height: 'auto',
        width: '500px',
        data: this.user,
      })
      .afterClosed()
      .subscribe((chat) => {
        if (chat) {
          this.store.dispatch(ChatActions.createChat({ chat }));
          this.onSelectChat.emit(chat);
        }
      });
  }

  search(term: string) {
    if (term) {
      term = term.toLowerCase();
      this.chats = this.chatDB.filter((chat) => {
        const title = (chat.name ?? '').toLowerCase();
        return title.includes(term);
      });
    } else {
      this.chats = [...this.chatDB];
    }
  }
}
