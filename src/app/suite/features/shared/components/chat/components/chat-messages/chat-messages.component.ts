import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
  ViewEncapsulation,
} from '@angular/core';
import { Store } from '@ngrx/store';
import { Datasource, IDatasource, UiScrollModule } from 'ngx-ui-scroll';
import { Observable, Subject, take, takeUntil } from 'rxjs';
import {
  Chat,
  ChatMessage,
} from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { ChatService } from '../../../../services/chat.service';
import { sortMessages } from '../../../../helpers/chat.helper';
import * as ChatMessageStore from '@store/chat-message';
import * as ChatStore from '@store/chat';
import { ChatSocketService } from 'src/app/suite/features/product-packages/features/chat/services/chat.socket.service';
import { NotifierService } from '../../../../services/notifier.service';
import { SystemChatMessageComponent } from '../system-chat-message/system-chat-message.component';
import { ChatMessageComponent } from '../chat-message/chat-message.component';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-chat-messages',
  standalone: true,
  imports: [
    UiScrollModule,
    NgIf,
    SystemChatMessageComponent,
    ChatMessageComponent,
  ],
  templateUrl: './chat-messages.component.html',
  styleUrls: ['./chat-messages.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class ChatMessagesComponent implements OnInit, OnDestroy {
  @Input({ required: true }) activeChatId!: string;
  @Input({ required: true }) addMessage$!: Observable<ChatMessage>;
  @Input({ required: true }) fixScrollToBottom$!: Observable<void>;
  @Input({ required: true }) fixScroll$!: Observable<void>;
  @Input({ required: true }) reload$!: Observable<void>;
  @Input({ required: true }) messageCount!: number;
  @Input({ required: true }) totalMessageCount!: number;
  @Input({ required: true }) chat!: Chat;
  @Output() isEndOfPage = new EventEmitter<boolean>();
  @Output() reply = new EventEmitter<ChatMessage>();
  @Output() itemCount = new EventEmitter<number>();
  @Output() scrollToBottom = new EventEmitter<void>();
  @ViewChild('chatMessagesTemplate', { static: true })
  chatMessagesTemplate!: TemplateRef<any>;

  public datasource!: IDatasource<ChatMessage>;
  private MIN = 1 as const;
  private PAGE_SIZE = 20 as const;
  private isFirstTimeLoad = true;
  private isLoading = false;
  private unsubscriber = new Subject<void>();

  constructor(
    private readonly chatService: ChatService,
    private readonly chatSocketService: ChatSocketService,
    private readonly notifier: NotifierService,
    private readonly store: Store,
    private readonly viewContainerRef: ViewContainerRef
  ) {}

  ngOnInit(): void {
    this.viewContainerRef.createEmbeddedView(this.chatMessagesTemplate);
    this.viewContainerRef.element.nativeElement.remove();
    setTimeout(() => {
      this.initDatasource();
    }, 10);

    this.addMessage$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe(async (message) => {
        this.datasource.adapter
          ?.append({
            items: [message],
          })
          .catch(() => this.fixScroll());

        setTimeout(() => {
          this.scrollToMessage(message);
          this.scrollToBottom.emit();
        }, 100);
      });

    this.fixScroll$.pipe(takeUntil(this.unsubscriber)).subscribe(() => {
      this.fixScroll();
    });

    this.fixScrollToBottom$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe(async () => {
        await this.datasource.adapter?.pause().catch(() => this.fixScroll());
        setTimeout(async () => {
          await this.datasource.adapter?.resume().catch(() => this.fixScroll());
        }, 100);
      });

    this.reload$.pipe(takeUntil(this.unsubscriber)).subscribe(() => {
      this.datasource.adapter?.reload(-1).catch(() => this.fixScroll());
    });
  }

  ngOnDestroy(): void {
    this.unsubscriber.next();
    this.unsubscriber.complete();
  }

  scrollToMessage(message: ChatMessage) {
    this.datasource.adapter
      ?.fix({
        scrollToItem: (item) => item.data.id === message.id,
        scrollToItemOpt: { behavior: 'instant', block: 'end' },
      })
      .catch((error) => this.fixScroll());
  }

  fixScroll() {
    if (!this.datasource.adapter) return;
    this.datasource.adapter
      ?.check()
      .then(() => this.datasource.adapter?.fix({}))
      .catch(() => this.datasource.adapter?.fix({}));
  }

  computePage() {
    const page = Math.ceil(this.messageCount / this.PAGE_SIZE);
    const isNext = this.messageCount % this.PAGE_SIZE === 0;
    return isNext ? page : page > 0 ? page - 1 : page;
  }

  initDatasource() {
    const startIndex =
      this.totalMessageCount >= 10 ? -1 : -this.totalMessageCount;
    this.datasource = new Datasource<ChatMessage>({
      get: (index: number, count: number, success) => {
        const _index = -index - count + this.MIN;

        this.getLocalMessages(_index, count).then(async (messages) => {
          success(messages);

          if (this.isFirstTimeLoad) {
            this.isFirstTimeLoad = false;
            if (messages.length > 0) {
              this.store.dispatch(
                ChatStore.updateChatLastMessage({
                  message: messages[messages.length - 1],
                })
              );
            }
            setTimeout(() => {
              const message = messages.at(0);
              if (message) this.scrollToMessage(message);
            }, 500);
            this.loadUnReadMessages();
          }

          setTimeout(() => {
            this.itemCount.emit(this.datasource.adapter?.itemsCount ?? 0);
            this.fixScroll();
          }, 1000);
        });
      },
      settings: {
        startIndex,
        // padding: 0,
        // infinite: true,
        inverse: true,
      },
    });

    this.datasource.adapter?.init$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((active) => {
        if (active) {
          this.itemCount.emit(this.datasource.adapter?.itemsCount ?? 0);
        }
      });

    this.datasource.adapter?.eof$
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((isEnd) => {
        this.isEndOfPage.emit(isEnd);
      });
  }

  getLocalMessages(index: number, count: number) {
    const chatId = this.activeChatId;
    return new Promise<ChatMessage[]>((resolve, reject) => {
      const start = Math.max(this.MIN, index);
      const end = index + count - 1;
      let data: ChatMessage[] = [];

      if (start <= end) {
        this.store
          .select(ChatMessageStore.selectMessagesByChatId(chatId))
          .pipe(take(1))
          .subscribe((messages) => {
            data = sortMessages(messages)
              .slice(start - 1, end)
              .reverse();
          });
      }

      if (data.length > 0) resolve(data);
      this.getServerMessages(index, count).then((response) => {
        if (data.length === 0) resolve(response);
      });
    });
  }

  getServerMessages(index: number, count: number) {
    const hasMore = this.messageCount < this.totalMessageCount;
    const chatId = this.activeChatId;
    return new Promise<ChatMessage[]>((resolve) => {
      if (!hasMore) return resolve([]);

      let page = this.computePage();
      const start = Math.max(this.MIN, index);
      const end = index + count - 1;

      if (start <= end) {
        this.notifier.loading.next(true);
        this.isLoading = true;

        this.chatService
          .getPaginatedMessages(chatId, {
            page,
            pageSize: this.PAGE_SIZE,
          })
          .subscribe({
            next: ({ loadedMessages, messageCount }) => {
              this.store.dispatch(
                ChatMessageStore.addMessages({ messages: loadedMessages })
              );
              this.store.dispatch(
                ChatStore.updateChat({
                  update: {
                    changes: { messageCount },
                    id: this.activeChatId!,
                  },
                })
              );
              this.isLoading = false;
              this.notifier.loading.next(false);
              resolve(
                sortMessages(loadedMessages)
                  .slice(start - 1, end)
                  .reverse()
              );
            },
            error: () => {
              this.isLoading = false;
              this.notifier.loading.next(false);
            },
          });
      }
    });
  }

  onReply(message: ChatMessage) {
    this.reply.emit(message);
  }

  async onRemoveMessage(message: ChatMessage) {
    await this.datasource.adapter
      ?.remove({
        predicate: (item) => item.data.id === message.id,
      })
      .catch(() => this.fixScroll());
  }

  loadUnReadMessages() {
    this.chatService
      .getAllUnReadMessages(this.activeChatId)
      .subscribe(async (response) => {
        try {
          if (response && response.length > 0) {
            const messages = sortMessages([
              ...new Map<string, ChatMessage>(
                response.map((d) => [d.id!, d])
              ).values(),
            ]);

            this.store.dispatch(
              ChatStore.updateChatLastMessage({ message: messages[0] })
            );

            this.store
              .select(ChatMessageStore.filterDuplicates(messages))
              .pipe(take(1))
              .subscribe((unreadMessages) => {
                // this.datasource.adapter
                //   ?.append({ items: unreadMessages.reverse() })
                //   .then(() => this.fixScroll())
                //   .catch((error) => {
                //     this.fixScroll();
                //   });

                this.store.dispatch(
                  ChatMessageStore.addMessages({
                    messages: unreadMessages,
                  })
                );
                this.datasource.adapter
                  ?.reload(-1)
                  .catch(() => this.fixScroll());
              });
          }
        } catch (error) {
          console.log(error);
        }
        this.chatSocketService.markAllAsRead(this.activeChatId!);
      });
  }
}
