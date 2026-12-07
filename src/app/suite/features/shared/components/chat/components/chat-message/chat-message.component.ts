import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { ColorUtil } from 'src/app/utils/color.util';
import { ChatFormatService } from 'src/app/suite/features/shared/services/chat-format.service';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { EmojiPickerComponent } from 'src/app/suite/features/shared/components/emoji-picker/emoji-picker.component';
import { isEmojiOnly } from 'src/app/suite/features/shared/helpers/functions.helpers';
import { Store } from '@ngrx/store';
import { selectChatUser } from '@store/chat-user.store/chat-user.select';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';
import * as moment from 'moment';
import { selectMessageById } from '@store/chat-message/chat-message.selector';
import { ChatMenuComponent } from 'src/app/suite/features/shared/components/chat/components/chat-menu/chat-menu.component';
import { environment } from 'src/environments/environments';
import { addToSidebar } from '@store/chat-sidebar.store/chat-sidebar.action';
import {
  removeMessage,
  updateMessage,
} from '@store/chat-message/chat-message.actions';
import { EmojiClickEventDetail } from 'emoji-picker-element/shared';
import { UserModel } from 'src/app/suite/features/shared/models/user/user.model';
import * as AuthActions from '@store/auth.store';
import { ChatSidebarModes } from 'src/app/suite/features/shared/models/chat';
import {
  Chat,
  CHAT_EVENTS,
  ChatMessage,
  ChatMessageDeliveryStatus,
  ChatPayload,
  ChatUser,
  MESSAGE_TYPE,
  Reaction,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import {
  DatePipe,
  NgClass,
  NgFor,
  NgIf,
  NgTemplateOutlet,
} from '@angular/common';
import { PinnedMessageLogComponent } from '../pinned-message-log/pinned-message-log.component';
import { TimeFromNowPipe } from '../../../../pipes/time-from-now.pipe';
import { ParentMessageComponent } from '../parent-message/parent-message.component';
import { FileModule } from '../../../file/file.module';
import { ReactionComponent } from '../reaction/reaction.component';
import { CallLogComponent } from '../../../call/call-log/call-log.component';
import { ChatMessageDeletedComponent } from '../chat-message-deleted/chat-message-deleted.component';
import { EditMessageCardComponent } from '../edit-message-card/edit-message-card.component';
import { AvatarModule } from '../../../avatar/avatar.module';
import { SafePipe } from '../../../../pipes/safe.pipe';

@Component({
  selector: 'app-chat-message',
  templateUrl: './chat-message.component.html',
  styleUrls: ['./chat-message.component.scss'],
  encapsulation: ViewEncapsulation.None,
  standalone: true,
  imports: [
    AvatarModule,
    CallLogComponent,
    ChatMenuComponent,
    ChatMessageDeletedComponent,
    DatePipe,
    EditMessageCardComponent,
    EmojiPickerComponent,
    FileModule,
    NgClass,
    NgIf,
    NgTemplateOutlet,
    ParentMessageComponent,
    PinnedMessageLogComponent,
    ReactionComponent,
    SafePipe,
    TimeFromNowPipe,
    NgFor,
  ],
})
export class ChatMessageComponent implements AfterViewInit, OnInit, OnChanges {
  @Input() message!: ChatMessage;
  @Input() showAvatar: boolean = false;
  @Input() chat?: Chat;
  @Input() showMenu = true;
  @Input() showReactions = true;
  @Output() emitParent = new EventEmitter();
  @Output() emitReply = new EventEmitter();
  @Output() emitDelete = new EventEmitter();
  @Output() emitEdit = new EventEmitter();
  @Output() onSizeChange = new EventEmitter<{ itemSize: number }>();
  @Output() onRemoveMessage = new EventEmitter<ChatMessage>();
  @ViewChild(EmojiPickerComponent) emojiPicker!: EmojiPickerComponent;
  @ViewChild(ChatMenuComponent) menu!: ChatMenuComponent;
  @ViewChild('messageContainer', { static: false })
  messageContainer!: ElementRef<HTMLDivElement>;
  public showMessageBox = true;
  public refresh$ = new BehaviorSubject<boolean>(true);
  public groupedReactions: { reaction: string; count: number }[] = [];
  public defaultBackgroundColor = '#5b9ffe';
  public defaultUserBackgroundColor = '#E3E3E3';
  public isSending = false;
  public teamMembers = new Map<string, TeamMemberProfile>();
  public unsentBackgroundColor = '#f0f7fd';
  public unsentTextColor = '#707070';
  public user!: ChatUser;
  public unsubscriber = new Subject<void>();
  public TTL = 1 as const;
  public sender?: TeamMemberProfile = {};
  public isEdit = false;
  public iconAssets = environment.assetsIconsBaseUrl;
  private currentUser?: UserModel | null;
  public resizeObserver!: ResizeObserver;
  public maxWidth = 200;

  constructor(
    private chatSocketService: ChatSocketService,
    private chatFormatService: ChatFormatService,
    private store: Store,
    private cdr: ChangeDetectorRef
  ) {}

  ngAfterViewInit(): void {
    this.resizeObserver.observe(this.messageContainer.nativeElement);
  }

  ngOnChanges(changes: SimpleChanges): void {}

  ngOnInit(): void {
    this.store
      .select(AuthActions.selectCurrentUser)
      .subscribe((currentUser) => {
        this.currentUser = currentUser;
      });

    this.store
      .select(selectChatUser)
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((user) => {
        this.user = user!;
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

    if (this.message.deliveryStatus === ChatMessageDeliveryStatus.Pending) {
      this.store
        .select(selectMessageById(this.message.id!))
        .pipe(takeUntil(this.unsubscriber))
        .subscribe((message) => {
          this.setMessage(message);

          if (
            message &&
            message._id &&
            message.deliveryStatus === ChatMessageDeliveryStatus.Delivered
          ) {
            this.selectMessage(message._id);
            this.chatSocketService.markMessageAsRead({
              ...this.message,
              id: message._id,
            });
          }
        });
    } else {
      this.selectMessage(this.message.id!);
    }

    this.chatSocketService.markMessageAsRead(this.message);
    if (this.message.fID) {
      this.store.dispatch(removeMessage({ id: this.message.fID }));
    }

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        let height = entry.contentRect.height;
        let width = entry.contentRect.width;

        if (entry.contentBoxSize) {
          height = entry.contentBoxSize[0].blockSize;
          width = entry.contentBoxSize[0].inlineSize;
        }
        this.onSizeChange.emit({ itemSize: height });
        let percent = 0.55;
        if (width <= 400) percent = 0.78;
        this.maxWidth = width * percent;
      }
    });
  }

  get senderJobProUserId() {
    // return this.message.senderJobProUserId ?? '';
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

  get isCall() {
    return this.message.messageType === MESSAGE_TYPE.CALL;
  }

  get isDeleted() {
    return this.message.isDeleted;
  }

  get createdAt(): any {
    return this.message.createdAt ?? '';
  }

  setSenderStatus(sender: ChatUser) {
    if (this.sender && typeof sender === 'object') {
      this.sender.status = sender.status;
    }
  }

  groupReactions(): void {
    const reactionMap = new Map<string, number>();

    (this.message.reactions ?? []).forEach((reaction: Reaction) => {
      const reactionValue = reaction.reaction;

      if (reactionMap.has(reactionValue)) {
        reactionMap.set(
          reactionValue,
          (reactionMap.get(reactionValue) ?? 0) + 1
        );
      } else {
        reactionMap.set(reactionValue, 1);
      }
    });

    this.groupedReactions = Array.from(reactionMap.entries()).map(
      ([reaction, count]) => ({ reaction, count })
    );
    this.cdr.detectChanges();
  }

  getMentionUsername(jobProUserId: string) {
    return (this.teamMembers.get(jobProUserId)?.username || '').trim();
  }

  boldText(text: string, target: string) {
    const pattern = RegExp(`${target}`, 'gi');
    const html = `<strong>${target}</strong>`;
    return text.replace(pattern, html);
  }

  get text() {
    return `${this.chatFormatService.getMessageText(
      this.message,
      this.getTextColor()
    )}`;
  }

  textColor(color: string): string {
    return ColorUtil.getMatchColor(color);
  }

  getTextColor() {
    if (!this.isDelivered) return this.unsentTextColor;
    return this.textColor(this.chatBackgroundColor);
  }

  getDarkenedColor(hex: string, percent: number): string {
    return ColorUtil.getDarkenedColor(hex, percent);
  }

  pinMessage() {
    const payload: ChatPayload = {
      event: CHAT_EVENTS.PIN_UNPIN_MESSAGE,
      data: {
        messageId: this.message.id,
        isPinned: true,
        userId: this.user.id,
        chatId: this.message.chatId,
      },
    };
    this.chatSocketService.emitEvent(payload);
  }

  unpinMessage(messageId: string, chatId: string) {
    const payload: ChatPayload = {
      event: CHAT_EVENTS.PIN_UNPIN_MESSAGE,
      data: {
        messageId,
        isPinned: false,
        userId: this.user.id,
        chatId,
      },
    };
    this.chatSocketService.emitEvent(payload);
  }

  addReactionCount(reaction: string) {
    const payload: ChatPayload = {
      event: CHAT_EVENTS.ADD_REACTION_TO_MESSAGE,
      data: {
        messageId: this.message.id,
        reaction: reaction,
        chatId: this.message.chatId,
        userId: this.user.id,
        jobProUserId: this.user.jobProUserId,
      },
    };
    const exist = this.message.reactions?.find(
      (react) => react.reaction == reaction && react.userId == this.user.id
    );
    if (exist) payload.event = CHAT_EVENTS.REMOVE_REACTION_FROM_MESSAGE;

    this.chatSocketService.emitEvent(payload);
  }

  replyMessage() {
    this.emitReply.emit(this.message);
  }

  reactToMessage() {
    this.emojiPicker.toggle();
  }

  deleteMessage() {
    const payload: ChatPayload = {
      event: CHAT_EVENTS.DELETE_MESSAGE,
      data: { messageId: this.message.id, userId: this.user.id },
    };
    this.chatSocketService.emitEvent(payload);
    this.store.dispatch(
      updateMessage({ message: { ...this.message, isDeleted: true } })
    );
  }

  get isEmojiOnly() {
    const text = this.message.text ?? '';
    return isEmojiOnly(text);
  }

  handleEmojiSelection(event: EmojiClickEventDetail) {
    const emoji = event.unicode ?? '';
    this.chatSocketService.reactToMessage({ message: this.message, emoji });
  }

  get userBackgroundColor() {
    return this.defaultBackgroundColor;
  }

  get senderBackgroundColor() {
    return this.defaultBackgroundColor;
  }

  get chatBackgroundColor() {
    if (!this.isDelivered) return this.unsentBackgroundColor;
    return this.isCurrentUser
      ? this.defaultUserBackgroundColor
      : this.defaultBackgroundColor;
  }

  get hasReactions() {
    return (this.message.reactions ?? []).length > 0;
  }

  get files() {
    return this.message.files ?? [];
  }

  get urls() {
    const pattern =
      /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/g;
    const matched = (this.message.text ?? '').match(pattern);
    const urls: { [x: string]: string } = {};
    if (matched) {
      for (const item of matched) {
        urls[item] = item;
      }
    }
    return Object.values(urls);
  }

  get isDelivered() {
    return (
      this.message.deliveryStatus === undefined ||
      this.message.deliveryStatus === ChatMessageDeliveryStatus.Delivered
    );
  }

  get isTimeout() {
    return moment().diff(moment(this.message.createdAt), 'minute') >= this.TTL;
  }

  viewProfile() {
    this.store.dispatch(
      addToSidebar({
        sidebar: {
          chatId: this.message.chatId,
          jobProUserId: this.message.senderJobProUserId!,
          chatUserId:
            typeof this.message.sender === 'string'
              ? this.message.sender
              : this.message.sender.id!,
          mode: ChatSidebarModes.Profile,
        },
      })
    );
  }

  onEdit() {
    this.toggleEdit();
  }

  removeMessage() {
    this.store.dispatch(removeMessage({ id: this.message.id! }));
    this.onRemoveMessage.emit(this.message);
  }

  resendMessage() {
    this.isSending = true;
    this.chatSocketService.resendMessage(this.message);
  }

  get isNotDelivered() {
    return (
      this.message.deliveryStatus === ChatMessageDeliveryStatus.Pending ||
      this.message.deliveryStatus === ChatMessageDeliveryStatus.Failed
    );
  }

  toggleEdit(cancel = false) {
    if (cancel) {
      this.isEdit = false;
      return;
    }
    this.isEdit = true;
  }

  setMessage(message?: ChatMessage) {
    if (message) {
      this.message = message;
      this.setSenderStatus(message.sender);
    }
    this.groupReactions();
  }

  selectMessage(id: string) {
    this.store
      .select(selectMessageById(id))
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((message) => {
        this.setMessage(message);
      });
  }
}
