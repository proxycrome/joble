import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { Store } from '@ngrx/store';
import * as ChatBotMessageStore from '@store/chat-bot-message.store';
import * as moment from 'moment';
import { Subject, takeUntil } from 'rxjs';
import { ChatBotMessage } from 'src/app/suite/features/shared/models/chat/chat-bot';
import { ChatBotSocketService } from 'src/app/suite/features/shared/services/chat-bot-socket.service';
import { environment } from 'src/environments/environments';
import { v4 as uuid } from 'uuid';
import * as AiStore from '@store/ai-avatar.store';
import { AvatarCharacterModel } from 'src/app/suite/features/shared/models/ai-models/avatar-character';

@Component({
  selector: 'app-chat-bot',
  templateUrl: './chat-bot.component.html',
  styleUrls: ['./chat-bot.component.scss'],
})
export class ChatBotComponent implements OnInit, OnDestroy {
  @Input() chatBot: any;
  @Input() teamMembersMap: any;
  @Output() goBack = new EventEmitter<void>();
  @ViewChild('scrollContainer', { static: false }) scrollContainer!: ElementRef;
  canShow = true;

  mentions = [];
  selectedMessage!: any;
  messages: ChatBotMessage[] = [];
  groupedMessages: { [x: string]: ChatBotMessage[] } = {};
  groupKeys: string[] = [];
  isStreaming = false;
  isRecording = false;
  isSpeaking = false;
  profile: AvatarCharacterModel | null = null;
  bot = 'Britney';
  iconBaseUrl = environment.assetsIconsBaseUrl;
  newMessage: ChatBotMessage | null = null;
  unsubscriber = new Subject<void>();

  constructor(
    private chatBotSocketService: ChatBotSocketService,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.store
      .select(AiStore.selectAvatar)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((avatar) => {
        this.profile = avatar;
      });

    this.chatBotSocketService.status
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((status) => {});

    this.store
      .select(ChatBotMessageStore.selectChatState)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((state) => {
        this.isStreaming = state.isStreaming;
        console.log('Streaming::', this.isStreaming);
      });

    this.store
      .select(ChatBotMessageStore.selectAllMessages)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((messages) => {
        this.messages = messages;
      });

    this.chatBotSocketService.newMessage$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((message) => {
        this.newMessage = message;
        this.scrollToBottom();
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

  setIsStreaming(status: false) {
    this.store.dispatch(
      ChatBotMessageStore.updateBotState({ isStreaming: status })
    );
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

  storeHistory(data?: string) {
    const messages = JSON.parse(data ?? '[]')
      .filter((d: ChatBotMessage) => !!d.message)
      .map((message: ChatBotMessage) => ({
        ...message,
        id: message.message_id ?? uuid(),
        timestamp: moment(message.timestamp ?? '').format(
          'YYYY-MM-DD HH:mm:ss'
        ),
      }));
    this.store.dispatch(ChatBotMessageStore.addChatBotMessages({ messages }));
  }

  onGoBack() {
    this.goBack.emit();
  }

  onRecord(isRecording: boolean) {
    this.isRecording = isRecording;
  }

  onSpeak(speaking: boolean) {
    this.isSpeaking = speaking;
  }

  scrollToBottom(): void {
    if (this.scrollContainer) {
      const containerElement = this.scrollContainer.nativeElement;
      containerElement.scrollTop = 0;
    }
  }
}
