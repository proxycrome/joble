import { Component, Input } from '@angular/core';
import { CallStatus } from 'src/app/suite/features/shared/models/telephony/call.enums';

@Component({
  selector: 'app-call-status',
  templateUrl: './call-status.component.html',
  styleUrls: ['./call-status.component.scss'],
})
export class CallStatusComponent {
  @Input() status?: CallStatus;
  public CallStatus = CallStatus;
}
