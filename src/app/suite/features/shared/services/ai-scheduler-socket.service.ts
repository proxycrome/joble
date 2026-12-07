import { Injectable } from '@angular/core';
import { BehaviorSubject, map, Observable, retry } from 'rxjs';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';
import { environment } from 'src/environments/environments';
import {
  SCHEDULER_EVENTS,
  SchedulerMessage,
  SchedulerPayload,
  SchedulerResponse,
  SchedulerSocketStatus,
} from '../models/ai-scheduler/scheduler';
import { Store } from '@ngrx/store';
import * as AiSchedulerMessageStore from '@store/ai-scheduler.store';
import * as moment from 'moment';
import { v4 as uuid } from 'uuid';
import { CookieService } from 'ngx-cookie-service';
import { CalendarDateService } from './calendar-date.service';

@Injectable({
  providedIn: 'root',
})
export class AiSchedulerSocketService {
  public socket$!: WebSocketSubject<any>;
  private config = {
    introEnabled: 1,
    streamEnabled: 1,
  };
  private status$ = new BehaviorSubject<SchedulerSocketStatus>(0);
  public newMessage$ = new BehaviorSubject<SchedulerMessage | null>(null);

  constructor(
    private store: Store,
    private cookie: CookieService,
    private calendarService: CalendarDateService
  ) {
    this.connect();
    this.fromEvent().subscribe((response) => {
      
      const message = response as SchedulerMessage;

      if(message?.event?.other_details?.meeting_created){
        this.calendarService.newmeetingsubject.next(true)
      }

      const event =
      typeof response.event === 'object'
        ? response.event.name
        : response.event;

      switch (event) {
        case SCHEDULER_EVENTS.GREETINGS:
        case SCHEDULER_EVENTS.NEW_MESSAGE:
        case SCHEDULER_EVENTS.ACTION_RESPONSE:
          this.processMessage(message);
          // TODO: handle streams
          this.store.dispatch(
            AiSchedulerMessageStore.updateBotState({ isStreaming: false })
          );
          break;
        case SCHEDULER_EVENTS.USER_NEW_MESSAGE:
          this.addUserMessage(message);
          break;
        case SCHEDULER_EVENTS.HISTORY:
          this.storeHistory((response as SchedulerResponse).messages);
          break;
        case SCHEDULER_EVENTS.UNKNOWN_ERROR:
        case SCHEDULER_EVENTS.MESSAGE_FORMAT_ERROR:
          this.newMessage$.next(null);
          // TODO: handle streams
          this.store.dispatch(
            AiSchedulerMessageStore.updateBotState({ isStreaming: false })
          );
          break;
        default:
          break;
      }
    });

    // stop streaming
    this.store.dispatch(
      AiSchedulerMessageStore.updateBotState({ isStreaming: false })
    );
  }

  connect() {
    if (this.isConnected) return;
    const token = this.cookie.get('token') ?? '';

    const url = `${environment.AI_BASE}/api/britney/?auth_token=${token}`;
    this.status$.next(SchedulerSocketStatus.CONNECTING);
    this.socket$ = webSocket({
      url,
      closeObserver: {
        next: (response) => {
          this.status$.next(SchedulerSocketStatus.RECONNECTING);
          this.connect();
        },
      },
      openObserver: {
        next: (response) => {
          this.status$.next(SchedulerSocketStatus.CONNECTED);
        },
      },
    });
    this.config.introEnabled = 0;
  }

  disconnect() {
    this.status$.next(SchedulerSocketStatus.DISCONNECTED);
    this.socket$.complete();
  }

  get isConnected(): boolean {
    return !this.socket$ ? false : !this.socket$.closed;
  }

  fromEvent(): Observable<SchedulerResponse | SchedulerMessage> {
    return this.socket$!.asObservable().pipe(
      retry({ delay: 2000, resetOnSuccess: true }),
      map((message) => message)
    );
  }

  emitEvent(payload: SchedulerPayload) {
    this.socket$.next(payload);
  }

  get status() {
    return this.status$.asObservable();
  }

  storeHistory(data?: string) {
    const messages = JSON.parse(data ?? '[]')
      .filter((d: SchedulerMessage) => !!d.message)
      .map((message: SchedulerMessage) => ({
        ...message,
        id: message.message_id ?? uuid(),
        timestamp: moment(message.timestamp ?? new Date()).format(
          'YYYY-MM-DD HH:mm:ss'
        ),
      }));
    this.store.dispatch(
      AiSchedulerMessageStore.addAiScheduleMessages({ messages })
    );
  }



  private processMessage(message: SchedulerMessage) {
    this.store.dispatch(
      AiSchedulerMessageStore.addAiScheduleMessage({
        message,
      })
    );
    this.newMessage$.next(null);
  }

  addUserMessage(message: SchedulerMessage) {
    this.newMessage$.next(null);
    this.store.dispatch(
      AiSchedulerMessageStore.addAiScheduleMessage({
        message: {
          ...message,
          message_id: message.message_id ?? uuid(),
        },
      })
    );
  }
}
