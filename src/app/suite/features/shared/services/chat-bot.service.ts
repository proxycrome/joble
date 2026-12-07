import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ChatBotService {
  toggleRecorder$ = new BehaviorSubject<boolean>(false);
  constructor() {}
}
