import {
  Component,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import {
  CHAT_BOT_EVENTS,
  ChatBotMessage,
  ChatBotResponse,
} from '../../../../models/chat/chat-bot';
import { environment } from 'src/environments/environments';
import { Subject, takeUntil } from 'rxjs';
import { ChatBotSocketService } from '../../../../services/chat-bot-socket.service';
import * as ChatBotMessageStore from '@store/chat-bot-message.store';
import { Store } from '@ngrx/store';
import * as moment from 'moment';
import { v4 as uuid } from 'uuid';
import { AvatarCharacterModel } from '../../../../models/ai-models/avatar-character';
import * as AiStore from '@store/ai-avatar.store';

@Component({
  selector: 'app-chat-bot',
  templateUrl: './chat-bot.component.html',
  styleUrls: ['./chat-bot.component.scss'],
})
export class ChatBotComponent implements OnInit, OnDestroy {
  @Output() onGoBack = new EventEmitter<void>();

  canShow = true;
  mentions = [];
  selectedMessage!: any;
  messages: ChatBotMessage[] = [];
  isStreaming = false;
  isRecording = false;
  isMobile = true;
  isSpeaking = false;
  iconBaseUrl = environment.assetsIconsBaseUrl;
  unsubscriber = new Subject<void>();
  teamMembersMap = new Map<string, TeamMemberProfile>();
  profile: AvatarCharacterModel | null = null;
  bot = 'Britney';
  newMessage: ChatBotMessage | null = null;

  constructor(
    private chatBotSocketService: ChatBotSocketService,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.store
      .select(ChatBotMessageStore.selectChatState)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((state) => {
        this.isStreaming = state.isStreaming;
      });

    this.store
      .select(ChatBotMessageStore.selectAllMessages)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((messages) => {
        this.messages = messages;
      });

    this.store
      .select(AiStore.selectAvatar)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((avatar) => {
        this.profile = avatar;
      });

    this.chatBotSocketService.newMessage$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((message) => {
        this.newMessage = message;
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get name() {
    const name = 'Britney';
    return this.profile ? this.profile.name ?? name : name;
  }

  goBack() {
    this.onGoBack.emit();
  }

  onScroll(event: Event) {}

  storeHistory(data?: string) {
    const messages = JSON.parse(data ?? '[]')
      .filter((d: ChatBotMessage) => !!d.message)
      .map((message: ChatBotMessage) => ({
        ...message,
        message_id: message.message_id ?? uuid(),
        timestamp: moment(message.timestamp ?? '').format(
          'YYYY-MM-DD HH:mm:ss'
        ),
      }));
    this.store.dispatch(ChatBotMessageStore.addChatBotMessages({ messages }));
  }

  setMentions(mentions: any) {
    this.mentions = mentions;
  }

  sendMessage(message: any) {
    this.chatBotSocketService.sendMessage(message.text);
  }

  cancelReply(value?: any) {
    this.selectedMessage = null;
  }

  emitEmojiToggle(value: any) {}
}
