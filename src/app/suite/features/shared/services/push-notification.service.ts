import { inject, Injectable } from '@angular/core';
import {
  MessagePayload,
  Messaging,
  getToken,
  onMessage,
} from '@angular/fire/messaging';
import { BehaviorSubject } from 'rxjs';
import { environment } from 'src/environments/environments';
import { CreateServerTokenRequest } from '../models/notification';
import { HttpBackend, HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class PushNotificationService {
  private readonly _messaging = inject(Messaging);
  private readonly httpBackend = inject(HttpBackend);
  private http: HttpClient;
  private serviceWorkerRegistration?: ServiceWorkerRegistration;
  private API_URL = environment.NOTIFY_BASE_URL;

  public message$ = new BehaviorSubject<MessagePayload | null>(null);
  public token$ = new BehaviorSubject<string | null>(null);

  constructor() {
    this.http = new HttpClient(this.httpBackend);
  }

  private async requestPermission() {
    if (Notification.permission !== 'default') return;

    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      console.log('[Permission]:: granted');
    } else if (permission === 'denied') {
      console.log('[Permission]:: denied');
      throw new Error('Permission denied');
    }
  }

  async initializeNotification() {
    if (this.serviceWorkerRegistration) return;
    try {
      await this.requestPermission();
      this.serviceWorkerRegistration = await navigator.serviceWorker.register(
        'firebase-messaging-sw.dev.js',
        {
          type: 'module',
          scope: '__',
        }
      );
      this.token$.next(await this.getToken());
      onMessage(this._messaging, (it) => this.message$.next(it));
    } catch (error) {
      console.log(error);
    }
  }

  getToken() {
    return getToken(this._messaging, {
      serviceWorkerRegistration: this.serviceWorkerRegistration,
      vapidKey: environment.vapidKey,
    });
  }

  createServerToken(request: CreateServerTokenRequest) {
    return this.http.post(
      `${this.API_URL}/api/User/create-push-token`,
      request
    );
  }
}
