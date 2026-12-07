import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import {
  CHAT_EVENTS,
  Chat,
  ChatPayload,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import { ToastrService } from 'ngx-toastr';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-join-chat',
  templateUrl: './join-chat.component.html',
  styleUrls: ['./join-chat.component.scss'],
})
export class JoinChatComponent implements OnInit, OnDestroy {
  @Input() chat!: Chat;
  @Input('class') panelClass?: string;
  @Output() joined = new EventEmitter<string>();

  processing = false;
  teamMembers = new Map<string, TeamMemberProfile>();
  unsubscriber = new Subject<void>();

  constructor(
    private chatSocketService: ChatSocketService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.chatSocketService.teamMembers$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members) => {
        if (members) this.teamMembers = members;
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  joinCircle() {
    if (this.processing) return;
    this.processing = true;
    const data = {
      chatId: this.chat.id,
      username: this.teamMembers.get(this.chatSocketService.user.jobProUserId)
        ?.username,
    };

    const payload: ChatPayload = {
      event: CHAT_EVENTS.JOIN_CIRCLE,
      data: data,
    };
    this.chatSocketService.emitEvent(payload);

    const subscription = this.chatSocketService
      .fromEvent()
      .subscribe((payload) => {
        if (payload.event === CHAT_EVENTS.JOIN_CIRCLE) {
          this.processing = false;
          if (!payload.error) {
            this.toastr.info(`Joined ${this.chat.name} circle`);
            this.joined.emit(this.chatSocketService.user.jobProUserId);
          } else {
            this.toastr.error(
              `Failed to add you to the ${this.chat.name} circle`
            );
          }
          subscription.unsubscribe();
        }
      });
  }
}
