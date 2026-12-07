import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-sms-history',
  templateUrl: './sms-history.component.html',
  styleUrls: ['./sms-history.component.scss'],
})
export class SmsHistoryComponent {
  @Output() selectSms = new EventEmitter<any>();

  public sms = [
    {
      contact: {
        name: 'Dragnet',
      },
      message: 'You have been scheduled to attend...',
      date: `2025-07-10T13:39`,
    },
    {
      contact: {
        name: 'Dragnet',
      },
      message: 'You have been scheduled to attend...',
      date: `2025-07-10T13:39`,
    },
    {
      contact: {
        name: 'Dragnet',
      },
      message: 'You have been scheduled to attend...',
      date: `2025-07-10T13:39`,
    },
    {
      contact: {
        name: 'Dragnet',
      },
      message: 'You have been scheduled to attend...',
      date: `2025-07-10T13:39`,
    },
    {
      contact: {
        name: 'Dragnet',
      },
      message: 'You have been scheduled to attend...',
      date: `2025-07-10T13:39`,
    },
    {
      contact: {
        name: 'Dragnet',
      },
      message: 'You have been scheduled to attend...',
      date: `2025-07-10T13:39`,
    },
  ];

  onSelectSms(sms: any) {
    this.selectSms.emit(sms);
  }
}
