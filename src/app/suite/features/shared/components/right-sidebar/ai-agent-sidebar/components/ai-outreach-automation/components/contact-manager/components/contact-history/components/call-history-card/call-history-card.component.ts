import { Component, Input } from '@angular/core';
import {
  Call,
  CallDirection,
  CallHistoryStatus,
} from 'src/app/suite/features/shared/models/telephony';

@Component({
  selector: 'app-call-history-card',
  templateUrl: './call-history-card.component.html',
  styleUrls: ['./call-history-card.component.scss'],
})
export class CallHistoryCardComponent {
  @Input() timestamp!: string | number;
  @Input() calls: Call[] = [];
  public CallDirection = CallDirection;
  public CallStatus = CallHistoryStatus;
}
