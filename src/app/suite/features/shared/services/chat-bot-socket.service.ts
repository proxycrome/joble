import { Injectable } from '@angular/core';
import { BehaviorSubject, map, Observable, retry, take } from 'rxjs';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';
import { environment } from 'src/environments/environments';
import {
  CHAT_BOT_EVENTS,
  ChatBotMessage,
  ChatBotPayload,
  ChatBotResponse,
  ChatSocketStatus,
} from '../models/chat/chat-bot';
import { Store } from '@ngrx/store';
import * as ChatBotMessageStore from '@store/chat-bot-message.store';
import * as moment from 'moment';
import { v4 as uuid } from 'uuid';
import { CookieService } from 'ngx-cookie-service';

@Injectable({
  providedIn: 'root',
})
export class ChatBotSocketService {
  public newMessage$ = new BehaviorSubject<ChatBotMessage | null>(null);
  public socket$!: WebSocketSubject<any>;
  private config = {
    introEnabled: 1,
    streamEnabled: 1,
  };
  private status$ = new BehaviorSubject<ChatSocketStatus>(0);

  constructor(private store: Store, private cookie: CookieService) {
    this.store.dispatch(ChatBotMessageStore.clearChatBotMessages());
    this.connect();
    this.fromEvent().subscribe((response) => {
      const message = response as ChatBotMessage;
      const event =
        typeof response.event === 'object'
          ? response.event.name
          : response.event;

      switch (event) {
        case CHAT_BOT_EVENTS.GREETINGS:
        case CHAT_BOT_EVENTS.NEW_MESSAGE:
        case CHAT_BOT_EVENTS.ACTION_RESPONSE:
          this.processMessage(message);
          // TODO: handle streams
          this.store.dispatch(
            ChatBotMessageStore.updateBotState({ isStreaming: false })
          );
          break;
        case CHAT_BOT_EVENTS.USER_NEW_MESSAGE:
          this.addUserMessage(message);
          break;
        case CHAT_BOT_EVENTS.HISTORY:
          this.storeHistory((response as ChatBotResponse).messages);
          break;
        case CHAT_BOT_EVENTS.UNKNOWN_ERROR:
        case CHAT_BOT_EVENTS.MESSAGE_FORMAT_ERROR:
          this.newMessage$.next(null);
          // TODO: handle streams
          this.store.dispatch(
            ChatBotMessageStore.updateBotState({ isStreaming: false })
          );
          break;
        default:
          break;
      }
    });
    // stop streaming
    this.store.dispatch(
      ChatBotMessageStore.updateBotState({ isStreaming: false })
    );
  }

  connect() {
    if (this.isConnected) return;
    const token = this.cookie.get('token') ?? '';

    const url = `${environment.AI_BASE}/api/britney/?auth_token=${token}`;
    this.status$.next(ChatSocketStatus.CONNECTING);
    this.socket$ = webSocket({
      url,
      closeObserver: {
        next: (response) => {
          this.status$.next(ChatSocketStatus.RECONNECTING);
          this.connect();
        },
      },
      openObserver: {
        next: (response) => {
          this.status$.next(ChatSocketStatus.CONNECTED);
        },
      },
    });
    this.config.introEnabled = 0;
  }

  disconnect() {
    this.status$.next(ChatSocketStatus.DISCONNECTED);
    this.socket$.complete();
  }

  get isConnected(): boolean {
    return !this.socket$ ? false : !this.socket$.closed;
  }

  fromEvent(): Observable<ChatBotResponse | ChatBotMessage> {
    return this.socket$!.asObservable().pipe(
      retry({ delay: 2000, resetOnSuccess: true }),
      map((message) => message)
    );
  }

  emitEvent(payload: ChatBotPayload) {
    this.socket$.next(payload);
  }

  get status() {
    return this.status$.asObservable();
  }

  private storeHistory(data?: string) {
    const messages = JSON.parse(data ?? '[]')
      .filter((d: ChatBotMessage) => !!d.message)
      .map((message: ChatBotMessage) => ({
        ...message,
        id: message.message_id ?? uuid(),
        timestamp: moment(message.timestamp ?? new Date()).format(
          'YYYY-MM-DD HH:mm:ss'
        ),
      }));
    this.store.dispatch(ChatBotMessageStore.addChatBotMessages({ messages }));
  }

  private processMessage(message: ChatBotMessage) {
    this.store.dispatch(
      ChatBotMessageStore.addChatBotMessage({
        message,
      })
    );
    this.newMessage$.next(null);
    // this.newMessage$.pipe(take(1)).subscribe((oldMessage) => {
    //   if (message.message === null) {
    //     if (oldMessage) {
    //       this.store.dispatch(
    //         ChatBotMessageStore.addChatBotMessage({
    //           message: oldMessage,
    //         })
    //       );
    //     }
    //     this.store.dispatch(
    //       ChatBotMessageStore.updateBotState({ isStreaming: false })
    //     );
    //     this.newMessage$.next(null);
    //   } else {
    //     const content = oldMessage?.message ?? '';
    //     const newContent = message.message ?? '';
    //     this.newMessage$.next({
    //       ...message,
    //       message: {
    //         text: `${content}${newContent}`
    //       },
    //     });
    //   }
    // });
  }

  addUserMessage(message: ChatBotMessage) {
    this.newMessage$.next(null);
    this.store.dispatch(
      ChatBotMessageStore.addChatBotMessage({
        message: {
          ...message,
          message_id: message.message_id ?? uuid(),
        },
      })
    );
  }

  sendMessage(text: string) {
    this.store.dispatch(
      ChatBotMessageStore.updateBotState({ isStreaming: true })
    );
    this.emitEvent({
      message: text,
      streaming_enabled: false,
      use_history: true,
    });
  }
}
