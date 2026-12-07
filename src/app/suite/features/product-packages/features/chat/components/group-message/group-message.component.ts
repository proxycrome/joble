import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import {
  Chat,
  ChatMessage,
  ChatUser,
  MESSAGE_TYPE,
} from '../../model/interfaces';
import { ChatSocketService } from '../../services/chat.socket.service';
import { Store } from '@ngrx/store';
import { selectChatById } from '../../../../../../../store-core/store/chat/chat.selector';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';
import { Subject, takeUntil } from 'rxjs';
import { selectMessageById } from '@store/chat-message/chat-message.selector';

@Component({
  selector: 'app-group-message',
  templateUrl: './group-message.component.html',
  styleUrls: ['./group-message.component.scss'],
  encapsulation: ViewEncapsulation.Emulated,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GroupMessageComponent implements OnInit, OnChanges, OnDestroy {
  @Input() chat!: Chat;
  @Input() message!: ChatMessage;
  @Input() parentMessage: any;
  @Input() showAvatar: boolean = false;
  @Input() activeChannel: any;
  @Input() currentUserCardBackground!: string;
  @Output() emitParent: EventEmitter<string> = new EventEmitter();
  @Output() emitReply = new EventEmitter();
  @Output() emitDelete = new EventEmitter();
  @Output() emitUpdateReadBy = new EventEmitter();
  @Input() teamMembersMap = new Map<string, TeamMemberProfile>();
  @ViewChild('pinContainer', { static: false }) pinContainer!: ElementRef;
  @ViewChild('chatContainer', { static: false }) chatContainer!: ElementRef;
  user?: ChatUser;
  sender!: TeamMemberProfile;
  messageType: any;

  isEdit = false;
  unsubscriber = new Subject<void>();

  constructor(
    private chatSocketService: ChatSocketService,
    private cdr: ChangeDetectorRef,
    private store: Store
  ) {}

  ngOnChanges(changes: SimpleChanges): void {}

  ngOnInit() {
    this.messageType = this.message.messageType;
    this.sender = this.teamMembersMap.get(
      this.message.senderJobProUserId?.trim() ?? ''
    )!;

    this.store
      .select(selectChatUser)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => (this.user = user));

    this.store
      .select(selectMessageById(this.message.id!))
      .subscribe((message) => {
        if (message) {
          this.message = message;
          this.cdr.detectChanges();
        }
      });

    this.chatSocketService.markMessageAsRead(this.message);
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  openParentMessage(id: string) {
    this.emitParent.emit(id);
  }

  replyMessage() {
    this.emitReply.emit(this.message);
  }

  deleteMessage() {
    this.emitDelete.emit(this.message);
  }

  get isCall() {
    return this.message.messageType === MESSAGE_TYPE.CALL;
  }

  get isCurrentUser() {
    return this.message?.senderJobProUserId === this.user?.jobProUserId;
  }

  get wrapperStyle() {
    return {
      'padding-top': this.showAvatar && !this.isCurrentUser ? '25px' : '0px',
    };
  }

  get pinContainerStyle() {
    return {
      left: this.showAvatar ? '4.5rem' : '1.5rem',
    };
  }

  toggleEdit(cancel = false) {
    if (cancel) {
      this.isEdit = false;
      return;
    }
    this.isEdit = true;
  }
}
