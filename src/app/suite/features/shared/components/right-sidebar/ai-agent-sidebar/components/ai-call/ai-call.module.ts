import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OutgoingCallComponent } from './components/outgoing-call/outgoing-call.component';
import { IncomingCallComponent } from './components/incoming-call/incoming-call.component';
import { AvatarModule } from '../../../../avatar/avatar.module';
import { SvgIconComponent } from '../../../../svg-icon/svg-icon.component';
import { CallActionsComponent } from './components/call-actions/call-actions.component';
import { CallTimerComponent } from './components/call-timer/call-timer.component';
import { MiniCallComponent } from './components/mini-call/mini-call.component';
import { CallStatusComponent } from './components/call-status/call-status.component';

const components = [
  OutgoingCallComponent,
  IncomingCallComponent,
  CallActionsComponent,
  CallTimerComponent,
  MiniCallComponent,
  CallStatusComponent,
];

@NgModule({
  declarations: components,
  exports: components,
  imports: [CommonModule, AvatarModule, SvgIconComponent],
})
export class AiCallModule {}
