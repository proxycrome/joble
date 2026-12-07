import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  Signal,
} from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { AvatarCharacterModel } from 'src/app/suite/features/shared/models/ai-models/avatar-character';
import * as AiStore from '@store/ai-avatar.store';
import { Store } from '@ngrx/store';
import { ChatBotService } from 'src/app/suite/features/shared/services/chat-bot.service';
import { Router } from '@angular/router';
import { CHAT_BASE_URL } from 'src/app/suite/features/shared/constants/chat';
import { ChatSocketService } from '../../services/chat.socket.service';
import { CommonModule } from '@angular/common';
import { AvatarModule } from 'src/app/suite/features/shared/components/avatar/avatar.module';
import { JobChatDashboardViews } from '../../model/job-chat-dashboard-views';
import { CollapseComponent } from 'src/app/suite/features/shared/components/collapse/collapse.component';
import { SvgIconComponent } from 'src/app/suite/features/shared/components/svg-icon/svg-icon.component';
import { ChatBotHistoryItemCardComponent } from '../chat-bot-history-item-card/chat-bot-history-item-card.component';
import { MatDialog } from '@angular/material/dialog';
import { ChatBotHistorySearchComponent } from '../chat-bot-history-search/chat-bot-history-search.component';
import { ChatAgentConversation } from 'src/app/suite/features/shared/models/ai-agent/chat-agent.interfaces';
import {
  fetchChatAgentConversations,
  selectAllChatAgentConversations,
} from '@store/ai-chat-agent.store';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    AvatarModule,
    CollapseComponent,
    SvgIconComponent,
    ChatBotHistoryItemCardComponent,
  ],
  selector: 'app-chat-item-bot',
  templateUrl: './chat-item-bot.component.html',
  styleUrls: ['./chat-item-bot.component.scss'],
})
export class ChatItemBotComponent implements OnInit {
  @Output() selectChat = new EventEmitter<string>();
  @Output() voiceRecord = new EventEmitter();
  public activeChatId = '';
  public bot = {
    username: 'Britney',
    profilePictureUrl: 'assets/images/chat_bot_avatar.png',
    id: 'chat-bot',
  };
  public profile: AvatarCharacterModel | null = null;
  public isCollapsed = true;
  public isHistoryMenuOpened = false;
  public unsubscriber = new Subject<void>();
  public conversations: Signal<ChatAgentConversation[]>;
  public maxConversations = 5;

  constructor(
    private store: Store,
    private chatBotService: ChatBotService,
    private chatSocketService: ChatSocketService,
    private router: Router,
    private dialog: MatDialog
  ) {
    this.conversations = this.store.selectSignal(
      selectAllChatAgentConversations
    );
    this.store.dispatch(
      fetchChatAgentConversations({ skip: 0, limit: 30, filters: {} })
    );
  }

  ngOnInit(): void {
    this.store
      .select(AiStore.selectAvatar)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((avatar) => {
        this.profile = avatar;
      });

    this.chatSocketService.activeChatId$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((id) => (this.activeChatId = id));
  }

  get botName() {
    const name = 'Britney';
    return this.profile ? this.profile.name ?? name : name;
  }

  get isActive() {
    return this.activeChatId === JobChatDashboardViews.ChatAgent;
  }

  newChat() {
    this.chatSocketService.activeChatId$.next(JobChatDashboardViews.ChatAgent);
    this.router.navigateByUrl(
      `${CHAT_BASE_URL}/${JobChatDashboardViews.ChatAgent}`
    );
  }

  onBotVoiceRecorder() {
    this.chatBotService.toggleRecorder$.next(true);
  }

  onSearch() {
    this.dialog.open(ChatBotHistorySearchComponent, {
      width: '550px',
      maxWidth: '550px',
      minHeight: '100px',
    });
  }
}
