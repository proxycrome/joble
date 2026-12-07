import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
  ViewContainerRef,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatMenu, MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';
import { SvgIconComponent } from 'src/app/suite/features/shared/components/svg-icon/svg-icon.component';
import { CHAT_BASE_URL } from 'src/app/suite/features/shared/constants/chat';
import { ChatAgentConversation } from 'src/app/suite/features/shared/models/ai-agent/chat-agent.interfaces';
import { SafePipe } from 'src/app/suite/features/shared/pipes/safe.pipe';
import { ConfirmationModalComponent } from '../../../jobble-calendar/modals/confirmation-modal/confirmation-modal.component';
import { Store } from '@ngrx/store';
import {
  deleteChatAgentConversation,
  deleteChatAgentConversationFailure,
  deleteChatAgentConversationSuccess,
} from '@store/ai-chat-agent.store';
import { Actions, ofType } from '@ngrx/effects';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { NgIf } from '@angular/common';
import { ClickOutsideDirective } from 'src/app/suite/features/shared/directives/click-outside.directive';
import { ChatAgentConversationFormComponent } from '../../modals/chat-agent-conversation-form/chat-agent-conversation-form.component';

@Component({
  selector: 'app-chat-bot-history-item-card',
  templateUrl: './chat-bot-history-item-card.component.html',
  styleUrls: ['./chat-bot-history-item-card.component.scss'],
  standalone: true,
  imports: [
    SvgIconComponent,
    MatMenuModule,
    SafePipe,
    MatProgressSpinnerModule,
    NgIf,
    ClickOutsideDirective,
  ],
})
export class ChatBotHistoryItemCardComponent implements OnInit, AfterViewInit {
  @Input() conversation!: ChatAgentConversation;
  @Output() menuOpened = new EventEmitter<boolean>();

  public processing = false;

  constructor(
    private readonly actions: Actions,
    private readonly dialog: MatDialog,
    private readonly router: Router,
    private readonly store: Store,
    private readonly viewContainer: ViewContainerRef
  ) {}

  ngOnInit(): void {
    this.actions.pipe(ofType(deleteChatAgentConversation)).subscribe(() => {
      this.processing = true;
    });

    this.actions
      .pipe(
        ofType(
          deleteChatAgentConversationSuccess,
          deleteChatAgentConversationFailure
        )
      )
      .subscribe(() => {
        this.processing = false;
      });
  }

  ngAfterViewInit(): void {}

  viewChat() {
    this.router
      .navigateByUrl(`${CHAT_BASE_URL}`, { skipLocationChange: true })
      .then(() => {
        this.router.navigateByUrl(
          `${CHAT_BASE_URL}/agent/${this.conversation.id}`
        );
      });
  }

  confirm(buttonText: string, question: string) {
    return this.dialog
      .open(ConfirmationModalComponent, {
        maxWidth: `350px`,
        data: {
          key: buttonText,
          question,
        },
      })
      .afterClosed();
  }

  deleteConversation() {
    this.confirm(
      'Delete',
      'Are you sure you want to delete this conversation?'
    ).subscribe((result) => {
      if (result) {
        this.store.dispatch(
          deleteChatAgentConversation({ id: this.conversation.id })
        );
        this.router
          .navigateByUrl(`${CHAT_BASE_URL}`, { skipLocationChange: true })
          .then(() => {
            this.router.navigateByUrl(`${CHAT_BASE_URL}/agent`);
          });
      }
    });
  }

  onEdit() {
    this.dialog.open(ChatAgentConversationFormComponent, {
      width: '350px',
      minHeight: '200px',
      data: { conversation: this.conversation },
    });
  }
}
