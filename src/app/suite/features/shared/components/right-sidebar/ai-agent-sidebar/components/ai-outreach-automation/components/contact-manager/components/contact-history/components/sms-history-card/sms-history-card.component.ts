import { Component, EventEmitter, Input, Output } from '@angular/core';
import { v4 as uuid } from 'uuid';
@Component({
  selector: 'app-sms-history-card',
  templateUrl: './sms-history-card.component.html',
  styleUrls: ['./sms-history-card.component.scss'],
})
export class SmsHistoryCardComponent {
  @Input() sms!: {
    contact: {
      name: string;
    };
    message: string;
    date: string;
  };
  @Output() select = new EventEmitter<any>();

  public testID = `test-${uuid()}`;

  constructor() {}

  onSelect() {
    this.select.emit(this.sms);
  }
}
