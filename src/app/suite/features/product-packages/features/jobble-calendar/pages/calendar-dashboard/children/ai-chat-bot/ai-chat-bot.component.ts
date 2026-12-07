import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { Store } from '@ngrx/store';
import * as AiSchedulerMessageStore from '@store/ai-scheduler.store';
import * as moment from 'moment';
import { Subject, takeUntil } from 'rxjs';
import { SchedulerMessage } from 'src/app/suite/features/shared/models/ai-scheduler/scheduler';
import { AiSchedulerSocketService } from 'src/app/suite/features/shared/services/ai-scheduler-socket.service';
import { environment } from 'src/environments/environments';
import { v4 as uuid } from 'uuid';

@Component({
  selector: 'app-ai-chat-bot',
  templateUrl: './ai-chat-bot.component.html',
  styleUrls: ['./ai-chat-bot.component.scss']
})
export class AiChatBotComponent {
  isNotification = true;
  isMessage = false;
  isVoiceChat = false;
  isHistory = false;
  isTyping = false;

  @Input() chatBot: any;
  @Input() teamMembersMap: any;
  @Input() meetings: any;
  canShow = true;

  mentions = [];
  selectedMessage!: any;
  messages: SchedulerMessage[] = [];
  groupedMessages: { [x: string]: SchedulerMessage[] } = {};
  groupKeys: string[] = [];
  isStreaming = false;
  isRecording = false;
  isSpeaking = false;
  bot = 'Britney';
  iconBaseUrl = environment.assetsIconsBaseUrl;
  unsubscriber = new Subject<void>();

  constructor(
    private aiSchedulerSocketService: AiSchedulerSocketService,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.aiSchedulerSocketService.status
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((status) => {
        // this.setIsStreaming(false);
      });

    this.store
      .select(AiSchedulerMessageStore.selectAiScheduleState)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((state) => {
        this.isStreaming = state.isStreaming;
      });

    this.store
      .select(AiSchedulerMessageStore.selectAllSchedulerMessages)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((messages) => {
        this.messages = messages;        
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  updateView(data: any){
    this.isNotification = false;
    this.isVoiceChat = false;
    this.isMessage = true
  }

  updateVoiceView(data: any){
    console.log(data);
    
    if (data == 'voice') {
      this.isNotification = false;
      this.isVoiceChat = true;
      this.isMessage = false;
      this.isHistory = false;
      return
    }

    if (data == 'history') {
      this.isNotification = false;
      this.isVoiceChat = false;
      this.isMessage = false;
      this.isHistory = true;
      return
    }

    this.isHistory = false;
    this.isNotification = false;
    this.isVoiceChat = false;
    this.isMessage = true;
  }

  setIsStreaming(status: false) {
    this.store.dispatch(
      AiSchedulerMessageStore.updateBotState({ isStreaming: status })
    );
  }

  setMentions(mentions: any) {
    this.mentions = mentions;
  }

  cancelReply(value?: any) {
    this.selectedMessage = null;
  }

  storeHistory(data?: string) {
    const messages = JSON.parse(data ?? '[]')
      .filter((d: SchedulerMessage) => !!d.message)
      .map((message: SchedulerMessage) => ({
        ...message,
        id: message.message_id ?? uuid(),
        timestamp: moment(message.timestamp ?? '').format(
          'YYYY-MM-DD HH:mm:ss'
        ),
      }));
    this.store.dispatch(AiSchedulerMessageStore.addAiScheduleMessages({ messages }));
  }

  onRecord(isRecording: boolean) {
    this.isRecording = isRecording;
  }

  onSpeak(speaking: boolean) {
    this.isSpeaking = speaking;
  }

}
