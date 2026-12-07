import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-sms-message',
  templateUrl: './sms-message.component.html',
  styleUrls: ['./sms-message.component.scss'],
})
export class SmsMessageComponent {
  @Input() message!: { userId: string };
  public currentUser = { Id: 'me' };
}
