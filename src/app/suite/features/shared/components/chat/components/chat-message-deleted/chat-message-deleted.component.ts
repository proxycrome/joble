import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChatMessage } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { UserModel } from '../../../../models/user/user.model';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { Subject, takeUntil } from 'rxjs';
import { TeamMemberProfile } from '../../../../models/chat/chat-team-members.model';
import { TimeFromNowPipe } from '../../../../pipes/time-from-now.pipe';

@Component({
  selector: 'app-chat-message-deleted',
  standalone: true,
  imports: [CommonModule, TimeFromNowPipe],
  templateUrl: './chat-message-deleted.component.html',
  styleUrls: ['./chat-message-deleted.component.scss'],
})
export class ChatMessageDeletedComponent implements OnInit {
  @Input() message!: ChatMessage;
  public currentUser?: UserModel | null;
  public sender?: TeamMemberProfile;
  public unsubscriber = new Subject<void>();
  private teamMembers = new Map<string, TeamMemberProfile>();

  constructor(
    private readonly chatSocketService: ChatSocketService,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.store
      .select(AuthActions.selectCurrentUser)
      .subscribe((currentUser) => {
        this.currentUser = currentUser;
      });

    this.chatSocketService.teamMembers$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members) => {
        if (members) {
          this.teamMembers = members;

          const sender = members.get(this.senderJobProUserId);
          this.sender = sender ?? this.sender;
        }
      });
  }

  get senderJobProUserId() {
    const jobProUserID =
      typeof this.message.sender === 'object' &&
      'jobProUserId' in this.message.sender
        ? this.message.sender.jobProUserId
        : this.message.senderJobProUserId ?? '';
    return jobProUserID;
  }

  get isCurrentUser() {
    return this.senderJobProUserId === this.currentUser?.Id;
  }

  get name() {
    return this.isCurrentUser
      ? 'You'
      : (this.sender ?? { username: '' }).username;
  }
}
