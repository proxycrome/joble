import { Component, ElementRef, Signal, ViewChild } from '@angular/core';
import { Store } from '@ngrx/store';
import * as AiAvatarStore from '@store/ai-avatar.store';
import { Subject, take, takeUntil } from 'rxjs';
import { AvatarModule } from 'src/app/suite/features/shared/components/avatar/avatar.module';
import { SvgIconComponent } from 'src/app/suite/features/shared/components/svg-icon/svg-icon.component';
import { TextEditorModule } from 'src/app/suite/features/shared/components/text-editor/text-editor.module';
import { environment } from 'src/environments/environments';
import { ChatAgentModule } from '../../chat-agent.module';
import { ActivatedRoute } from '@angular/router';
import {
  sendChatAgentConversationMessage,
  sendChatAgentConversationMessageFailure,
  sendChatAgentConversationMessageSuccess,
  fetchChatAgentConversationById,
  selectChatAgentConversationById,
} from '@store/ai-chat-agent.store';
import {
  ChatAgentConversation,
  ChatAgentMessage,
} from 'src/app/suite/features/shared/models/ai-agent/chat-agent.interfaces';
import { FormControl, Validators } from '@angular/forms';
import { Actions, ofType } from '@ngrx/effects';
import { NgFor, NgSwitch, NgSwitchCase } from '@angular/common';
import { AiChatAgentService } from 'src/app/suite/features/shared/services/ai-chat-agent.service';
import { selectChatAgentMessagesByConversationId } from '@store/ai-chat-agent-message.store/ai-chat-agent-message.selectors';
import { addChatAgentMessagePrompt } from '@store/ai-chat-agent-message.store/ai-chat-agent-message.actions';
import { SafePipe } from 'src/app/suite/features/shared/pipes/safe.pipe';

const defaultProfile = {
  username: 'Britney',
  profilePictureUrl: `${environment.assetsImagesBaseUrl}ai-britney.png`,
};

@Component({
  selector: 'app-agent-chat',
  templateUrl: './agent-chat.component.html',
  styleUrls: ['./agent-chat.component.scss'],
  standalone: true,
  imports: [
    AvatarModule,
    TextEditorModule,
    SvgIconComponent,
    ChatAgentModule,
    NgFor,
    NgSwitch,
    NgSwitchCase,
    SafePipe,
  ],
})
export class AgentChatComponent {
  @ViewChild('scrollContainer', { static: true })
  scrollContainer!: ElementRef<HTMLElement>;
  public agent = defaultProfile;
  public conversation: ChatAgentConversation | null | undefined;
  public messages: Signal<ChatAgentMessage[]>;
  public inputControl = new FormControl('', [Validators.required]);
  public processing = false;
  public conversationId = '';
  public resetEditor = new Subject<void>();
  private unsubscriber = new Subject<void>();

  constructor(
    private readonly actions$: Actions,
    private readonly route: ActivatedRoute,
    private readonly chatAgentService: AiChatAgentService,
    private readonly store: Store
  ) {
    const id = this.route.snapshot.params['id'];
    this.conversationId = id;

    this.messages = this.store.selectSignal(
      selectChatAgentMessagesByConversationId(id)
    );
    this.actions$
      .pipe(
        ofType(
          sendChatAgentConversationMessageSuccess,
          sendChatAgentConversationMessageFailure
        )
      )
      .subscribe(() => {
        this.processing = false;
      });

    this.chatAgentService.newPrompt$.pipe(take(1)).subscribe((message) => {
      if (message) {
        this.prompt(message);
        this.chatAgentService.clearPrompt();
      } else {
        this.store.dispatch(fetchChatAgentConversationById({ id }));
      }
    });
  }

  ngOnInit(): void {
    this.scrollContainer.nativeElement.scroll(0, 1);

    this.store
      .select(AiAvatarStore.selectAvatar)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((avatar) => {
        if (avatar) {
          this.agent.profilePictureUrl =
            avatar.image_url ?? defaultProfile.profilePictureUrl;
          this.agent.username = avatar.name ?? defaultProfile.username;
        }
      });

    this.store
      .select(selectChatAgentConversationById(this.conversationId))
      .subscribe((conversation) => {
        this.conversation = conversation;
      });
  }

  onSend() {
    if (this.inputControl.invalid) return;

    const message = this.inputControl.value!;
    this.inputControl.patchValue('');
    this.prompt(message);
  }

  prompt(message: string) {
    if (this.processing || !message) return;

    this.processing = true;
    // this.store.dispatch(
    //   addChatAgentConversationPrompt({
    //     conversation_id: this.conversationId,
    //     message,
    //   })
    // );

    this.resetEditor.next();
    this.store.dispatch(
      addChatAgentMessagePrompt({
        content: message,
        conversationId: this.conversationId,
      })
    );
    this.store.dispatch(
      sendChatAgentConversationMessage({
        request: {
          conversation_id: this.conversationId,
          include_sources: true,
          max_tokens: 1,
          message,
          stream: true,
          temperature: 2,
        },
      })
    );
    setTimeout(() => {
      const element = this.scrollContainer.nativeElement;
      element.scroll({ top: element.scrollHeight, behavior: 'smooth' });
    });
  }
}
