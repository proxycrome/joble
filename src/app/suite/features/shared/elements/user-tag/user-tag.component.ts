import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { ChatSocketService } from '../../../product-packages/features/chat/services/chat.socket.service';
import { TeamMemberProfile } from '../../models/chat/chat-team-members.model';
import { MatMenuTrigger } from '@angular/material/menu';
import {
  CHAT_CALL_FORMAT,
  ChatUser,
} from '../../../product-packages/features/chat/model/interfaces';
import { Subject, take, takeUntil } from 'rxjs';
import { NotifierService } from '../../services/notifier.service';
import { Store } from '@ngrx/store';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';
import { CallService } from '../../components/call/services/call.service';
import { Router } from '@angular/router';
import { ChatService } from '../../services/chat.service';

@Component({
  selector: 'app-user-tag',
  templateUrl: './user-tag.component.html',
  styleUrls: ['./user-tag.component.scss'],
})
export class UserTagComponent implements OnInit, OnDestroy {
  @Input() userId!: string;
  @Input() chatId!: string;
  @Input() color = 'inherit';
  @Output() remove = new EventEmitter();
  @ViewChild(MatMenuTrigger) userDialogTrigger!: MatMenuTrigger;
  isCalling = false;
  isProcessing = false;
  user?: TeamMemberProfile;
  currentUser?: ChatUser;
  timedOutCloser: any;
  CHAT_CALL_FORMAT = CHAT_CALL_FORMAT;
  unsubscriber = new Subject<void>();

  constructor(
    private callService: CallService,
    private chatSocketService: ChatSocketService,
    private chatService: ChatService,
    private notifier: NotifierService,
    private router: Router,
    private store: Store
  ) {}

  ngOnInit(): void {
    this.currentUser = this.chatSocketService.user;
    this.store
      .select(selectChatUser)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        this.currentUser = user;
      });

    this.chatSocketService.teamMembers$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((members) => {
        if (members) {
          this.user = members.get(this.userId);
        }
      });

    this.chatSocketService.showReceiverCallModal
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((callState: boolean) => {
        this.isCalling = callState;
      });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  get currentUserProfile() {
    return this.chatSocketService.teamMembers.get(
      this.currentUser?.jobProUserId ?? ''
    );
  }

  get isCurrentUser() {
    return this.userId === this.currentUser?.jobProUserId;
  }

  get hasChat() {
    return !!this.chatId;
  }

  get meta() {
    const data = {
      type: 'mention',
      data: {
        id: this.userId,
        name: this.user?.username,
      },
    };
    return JSON.stringify(data, null, 0);
  }

  openDialog() {
    if (this.timedOutCloser) {
      clearTimeout(this.timedOutCloser);
    }
    this.userDialogTrigger.openMenu();
  }

  closeDialog() {
    this.timedOutCloser = setTimeout(() => {
      this.userDialogTrigger.closeMenu();
    }, 50);
  }

  startCall(callFormat = CHAT_CALL_FORMAT.AUDIO) {
    const jobProUserID = this.userId;
    this.chatService.startChat(jobProUserID, {
      callFormat,
      jobProUserID,
    });
  }

  startChat() {
    this.chatService.startChat(this.userId);
  }

  get tag() {
    return `@${this.user?.username}`;
  }
}
