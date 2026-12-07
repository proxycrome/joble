import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import {
  CHAT_BOT_EVENTS,
  ChatBotMessage,
  ChatBotResponse,
} from 'src/app/suite/features/shared/models/chat/chat-bot';
import { AiSchedulerSocketService } from 'src/app/suite/features/shared/services/ai-scheduler-socket.service';
import * as AiSchedulerMessageStore from '@store/ai-scheduler.store';
import { Store } from '@ngrx/store';
import * as moment from 'moment';
import { v4 as uuid } from 'uuid';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import * as aiActions from '@store/ai-avatar.store';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { AddTeamMembersComponent } from 'src/app/suite/features/product-packages/features/pp-components/add-team-members/add-team-members.component';
import { AiScheduleMessageService } from 'src/app/suite/features/shared/services/ai-schedule-message.service';
import { ChatMessage } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { AvatarCharacterModel } from 'src/app/suite/features/shared/models/ai-models/avatar-character';

@Component({
  selector: 'app-ai-chat-input',
  templateUrl: './ai-chat-input.component.html',
  styleUrls: ['./ai-chat-input.component.scss']
})
export class AiChatInputComponent implements OnInit {
  @Output() fieldValue = new EventEmitter();
  @Input() externalMessage = new Subject<any>();
  // message!: string;
  messages: ChatBotMessage[] = [];
  isStreaming = false;
  isRecording = false;
  isMobile = true;
  isSpeaking = false;
  form!: FormGroup;
  unsubscriber = new Subject<void>();
  userLists: any[] = [];
  participants!: any[];
  @Input() message!: ChatMessage;
  isEdit!: boolean;
  canShow: boolean = true;
  selectedMessage: any;
  avatarCharacter!: AvatarCharacterModel | null;
  mentions = [];
  constructor(
    private aiSchedulerSocketService: AiSchedulerSocketService,
    private store: Store,
    private fb: FormBuilder,
    private dialog: MatDialog,
    private aiMessageService: AiScheduleMessageService
  ){
    this.store.select(aiActions.selectAvatar)
      .pipe(takeUntil(this.unsubscriber)).subscribe((avatar: any) => {
        this.avatarCharacter = avatar
      }
    )
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      title: ['', Validators.required]
    })

    this.aiMessageService.newMessage$.pipe(takeUntil(this.unsubscriber)).subscribe(
      message => {
        this.form.patchValue({title: message});
        this.sendMessage();
      }
    )

    this.store
      .select(AiSchedulerMessageStore.selectAiScheduleState)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((state) => {
        this.isStreaming = state.isStreaming;
      });
  }


  ngOnDestroy(): void {
    this.unsubscriber.next()
    this.unsubscriber.complete();
  }
  sendMessage() {
    if (this.form.invalid) return;
    // if (this.isStreaming) return;

    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    console.log('Time Zone:', timeZone);

    this.fieldValue.emit(true);
    this.store.dispatch(
      AiSchedulerMessageStore.updateBotState({ isStreaming: true })
    );
    this.aiSchedulerSocketService.emitEvent({
      message: this.form.value.title,
      streaming_enabled: false,
      use_history: true,
      participants_list: this.participants
    });
    this.form.reset();
  }

  openMembersDialog() {
    let dialogConfig = new MatDialogConfig();
    dialogConfig.minHeight = '50vh';
    dialogConfig.maxHeight = '90vh';
    dialogConfig.width = '40%';
    // dialogConfig.maxWidth = '100%';
    dialogConfig.backdropClass = 'back-drop';
    dialogConfig.panelClass = 'custom-popup-child';
    dialogConfig.data = { userlist: this.userLists };
    
    this.dialog
      .open(AddTeamMembersComponent, dialogConfig)
      .afterClosed()
      .subscribe((el: any) => {
        if (el) {
          this.userLists = el;
          this.participants = Array.from(this.userLists, (e: any) => e.Email)
        }
      });
  }

  toggleEdit(cancel = false) {
    if (cancel) {
      this.isEdit = false;
      return;
    }
    this.isEdit = true;
  }

  submitMessage(message: any) {
    this.form.patchValue({title: message.text})
    this.sendMessage();
  }

  cancelReply(value?: any) {
    this.selectedMessage = null;
  }

  setMentions(mentions: any) {
    this.mentions = mentions;
  }

  emitEmojiToggle(value: any) {}
}
