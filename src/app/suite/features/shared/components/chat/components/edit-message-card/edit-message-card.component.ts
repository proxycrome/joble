import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewEncapsulation,
} from '@angular/core';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import {
  Chat,
  CHAT_EVENTS,
  ChatMessage,
  ChatPayload,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import { FormControl } from '@angular/forms';
import { ChatFormatService } from '../../../../services/chat-format.service';
import { TextEditorModule } from '../../../text-editor/text-editor.module';

@Component({
  selector: 'app-edit-message-card',
  templateUrl: './edit-message-card.component.html',
  styleUrls: ['./edit-message-card.component.scss'],
  encapsulation: ViewEncapsulation.None,
  standalone: true,
  imports: [TextEditorModule],
})
export class EditMessageCardComponent implements OnInit, OnDestroy {
  // @Input() chat!: Chat;
  @Input() message!: ChatMessage;
  @Output() close = new EventEmitter<void>();
  teamMembers = new Map<string, TeamMemberProfile>();
  inputControl = new FormControl('');
  setText$ = new BehaviorSubject<string | null>(null);
  unsubscriber = new Subject<void>();

  constructor(
    private chatSocketService: ChatSocketService,
    private chatFormatService: ChatFormatService
  ) {}

  ngOnInit(): void {
    this.chatSocketService.teamMembers$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members) => {
        if (members) this.teamMembers = members;
      });

    const content = this.chatFormatService.formatEditMessageText(this.message);
    this.inputControl.patchValue(content);
    this.setText$.next(content);
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  exit() {
    this.close.emit();
  }

  save(text: string) {
    this.exit();
    const payload: ChatPayload = {
      data: { id: this.message.id, text, isEdited: true },
      event: CHAT_EVENTS.UPDATE_MESSAGE,
    };
    this.chatSocketService.emitEvent(payload);
  }
}
