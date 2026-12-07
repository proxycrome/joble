import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { Store } from '@ngrx/store';
import { selectPinnedMessages } from '@store/chat-message';
import { Observable, Subject, takeUntil } from 'rxjs';
import { ChatMessage } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { AvatarModule } from '../../../avatar/avatar.module';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import { ChatPinMessageComponent } from '../chat-pin-message/chat-pin-message.component';

@Component({
  selector: 'app-chat-pins',
  standalone: true,
  imports: [AvatarModule, ChatPinMessageComponent, NgFor, NgIf, AsyncPipe],
  templateUrl: './chat-pins.component.html',
  styleUrls: ['./chat-pins.component.scss'],
})
export class ChatPinsComponent implements OnInit, OnDestroy {
  @Input({ required: true }) chatId!: string;
  public messages$!: Observable<ChatMessage[]>;
  public teammembers: TeamMemberProfile[] = [];
  private unsubscriber = new Subject<void>();

  constructor(private store: Store) {}

  ngOnInit(): void {
    this.messages$ = this.store.select(selectPinnedMessages(this.chatId));
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  trackBy(index: number, message: ChatMessage) {
    return message.id!;
  }
}
