import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { Store } from '@ngrx/store';
import * as ChatBotMessageStore from '@store/chat-bot-message.store';
import { Subject, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environments';
import { MicVAD } from '@ricky0123/vad-web';
import { AudioRecordingService } from '../../services/audio-recording.service';
import { CustomFile } from 'src/app/suite/features/shared/components/text-editor/components/editor/editor.component';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { ChatBotService } from 'src/app/suite/features/shared/services/chat-bot.service';

export enum RecordModes {
  Stopped,
  Recording,
  Paused,
}

@Component({
  selector: 'app-bot-menu',
  templateUrl: './bot-menu.component.html',
  styleUrls: ['./bot-menu.component.scss'],
})
export class BotMenuComponent implements OnInit, OnDestroy {
  @Output() onSelect = new EventEmitter<{ text: string }>();
  @Output() onRecord = new EventEmitter<boolean>();
  @Output() onSpeak = new EventEmitter<boolean>();

  isRecording = false;
  iconBaseUrl = environment.assetsIconsBaseUrl;
  imageUrl = environment.assetsImagesBaseUrl;
  leftMenuItems = [
    {
      title: 'Create a new To-do for me',
      icon: { name: 'todo', url: 'task_square.svg' },
    },
    {
      title: 'Create an external meeting for me',
      icon: { name: 'external-meeting', url: 'device_message.svg' },
    },
  ];
  rightMenuItems = [
    {
      title: 'Send a message to someone for me',
      icon: { name: 'message', url: 'conversation.svg' },
    },
    {
      title: 'Create an internal meeting for me',
      icon: { name: 'internal-meeting', url: 'meeting.svg' },
    },
  ];
  isStreaming = false;
  isSpeaking = false;
  isPaused = false;
  vad: MicVAD | null = null;
  audioRecord?: SafeUrl;
  recordMode = RecordModes.Stopped;
  RecordModes = RecordModes;
  player: HTMLAudioElement | null = null;
  unsubscriber = new Subject<void>();

  constructor(
    private audioRecordingService: AudioRecordingService,
    private sanitizer: DomSanitizer,
    private store: Store,
    private chatBotService: ChatBotService
  ) {}

  ngOnInit(): void {
    this.chatBotService.toggleRecorder$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((record) => {
        if (record) {
          this.record();
        } else {
          this.stopRecord();
        }
      });

    this.store
      .select(ChatBotMessageStore.selectChatState)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((state) => {
        this.isStreaming = state.isStreaming;
      });

    this.audioRecordingService.getRecordedBlob().subscribe((data) => {
      const url = URL.createObjectURL(data.blob);
      this.audioRecord = this.sanitizer.bypassSecurityTrustUrl(url);
      this.player = new Audio(url);
      this.player.play();

      let filename = 'britney-audio-record';
      let audioFile: CustomFile = <CustomFile>{
        file: new File([data.blob], `${filename}.wav`, {
          type: data.blob.type,
        }),
        progress: 0,
      };

      //upload file here
    });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
    this.chatBotService.toggleRecorder$.next(false);
    this.stopPlayer();
  }

  async initVad() {
    if (this.vad) return;
    this.vad = await MicVAD.new({
      onSpeechStart: () => {
        this.isSpeaking = true;
        this.onSpeak.emit(this.isSpeaking);
      },
      onSpeechEnd: (audio) => {
        this.isSpeaking = false;
        this.onSpeak.emit(this.isSpeaking);
      },
    });
    this.vad.start();
  }

  select(text: string) {
    this.onSelect.emit({ text });
  }

  action() {
    if (this.recordMode === RecordModes.Paused) {
      this.stopRecord();
    } else if (this.recordMode === RecordModes.Recording) {
      this.pause();
    } else {
      this.record();
    }
  }

  pause() {
    this.recordMode = RecordModes.Paused;
    this.vad?.pause();
    this.onSpeak.emit(false);
    this.audioRecordingService.stopRecording();
  }

  record() {
    if (this.isStreaming) return;

    this.stopPlayer();
    this.onRecord.emit(true);
    this.recordMode = RecordModes.Recording;

    this.initVad();
    this.audioRecordingService.startRecording();
  }

  stopRecord() {
    this.stopPlayer();
    if (this.vad) {
      this.vad.destroy();
      this.vad = null;
      this.onRecord.emit(false);
      this.recordMode = RecordModes.Stopped;
      this.audioRecordingService.stopRecording();
    }
  }

  stopPlayer() {
    if (this.player) {
      try {
        this.player.pause();
        this.player = null;
      } catch (error) {}
    }
  }

  get micIcon() {
    switch (this.recordMode) {
      case RecordModes.Paused:
        return 'check-mark-white.svg';
      case RecordModes.Recording:
        return 'pause-white.svg';
      case RecordModes.Stopped:
        return 'microphone_white.svg';
    }
  }
}
