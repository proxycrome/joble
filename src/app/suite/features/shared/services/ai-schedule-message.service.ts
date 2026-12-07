import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AiScheduleMessageService {
  subject = new BehaviorSubject<string>('')
  newMessage$: Observable<string> = this.subject.asObservable()
  constructor() { }
}
