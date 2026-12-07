import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { AvatarCharacterModel } from 'src/app/suite/features/shared/models/ai-models/avatar-character';
import * as AiStore from '@store/ai-avatar.store';
import { Store } from '@ngrx/store';
import { ChatBotService } from 'src/app/suite/features/shared/services/chat-bot.service';
import { environment } from 'src/environments/environments';
import { ChatSocketService } from '../../services/chat.socket.service';
import { Router } from '@angular/router';
import { CHAT_BASE_URL } from 'src/app/suite/features/shared/constants/chat';
import { CommonModule } from '@angular/common';
import { AvatarModule } from 'src/app/suite/features/shared/components/avatar/avatar.module';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  standalone: true,
  imports: [CommonModule, AvatarModule, MatTooltipModule],
  selector: 'app-chat-item-ai-wiki',
  templateUrl: './chat-item-ai-wiki.component.html',
  styleUrls: ['./chat-item-ai-wiki.component.scss'],
})
export class ChatItemAiWikiComponent {
  @Output() selectChat = new EventEmitter<string>();
  @Output() voiceRecord = new EventEmitter();
  bot = {
    username: 'Britney',
    profilePictureUrl: 'assets/images/chat_bot_avatar.png',
    id: 'ai-wiki',
  };
  iconAssets = environment.assetsIconsBaseUrl;
  profile: AvatarCharacterModel | null = null;
  activeChatId = '';
  unsubscriber = new Subject<void>();

  constructor(
    private store: Store,
    private router: Router,
    private chatSocketService: ChatSocketService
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
  }

  get isActive() {
    return this.activeChatId === this.bot.id;
  }

  get name() {
    // const name = 'Britney';
    // return this.profile ? this.profile.name ?? name : name;
    return 'Luna';
  }

  onSelectChat() {
    this.chatSocketService.activeChatId$.next(this.bot.id);
    this.router.navigateByUrl(`${CHAT_BASE_URL}/${this.bot.id}`);
  }
}
