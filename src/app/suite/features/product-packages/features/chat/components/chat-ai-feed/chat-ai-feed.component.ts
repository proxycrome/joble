import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import * as AiStore from '@store/ai-avatar.store';
import { Subject, takeUntil } from 'rxjs';
import { ChatSocketService } from '../../services/chat.socket.service';
import { AvatarCharacterModel } from 'src/app/suite/features/shared/models/ai-models/avatar-character';
import { ChatItemAiWikiComponent } from '../chat-item-ai-wiki/chat-item-ai-wiki.component';
import { ChatItemBotComponent } from '../chat-item-bot/chat-item-bot.component';
import { ChatItemActivityComponent } from '../chat-item-activity/chat-item-activity.component';
import { selectHasAccessToWiki } from '@store/auth.store';

@Component({
  selector: 'app-chat-ai-feed',
  standalone: true,
  imports: [
    CommonModule,
    ChatItemAiWikiComponent,
    ChatItemBotComponent,
    ChatItemActivityComponent,
  ],
  templateUrl: './chat-ai-feed.component.html',
  styleUrls: ['./chat-ai-feed.component.scss'],
})
export class ChatAiFeedComponent implements OnInit {
  assistants = {
    Wiki: 'ai-wiki',
    Assistant: 'ai-assistant',
    Activities: 'activities',
  };
  activeChatId = '';
  profile: AvatarCharacterModel | null = null;
  hasWikiAccess?: boolean = false;
  unsubscriber = new Subject();

  constructor(
    private chatSocketService: ChatSocketService,
    private store: Store
  ) {}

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

    this.store
      .select(selectHasAccessToWiki)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((hasAccess) => {
        this.hasWikiAccess = hasAccess;
      });
  }

  get isWiki() {
    return this.assistants.Wiki === this.activeChatId;
  }

  get isAssistant() {
    return this.assistants.Assistant === this.activeChatId;
  }

  get isActivities() {
    return this.assistants.Activities === this.activeChatId;
  }
}
