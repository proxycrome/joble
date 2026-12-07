import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RepliesRoutingModule } from './replies.routing.module';
import { ReplyComponent } from './reply/reply.component';
import { ProposeTimeComponent } from './propose-time/propose-time.component';
import { NgMaterialModule } from '../ng-material/ng-material.module';
import { FormsModule } from '@angular/forms';
import { SharedModule } from '../suite/features/shared/shared.module';
import { ClosedMeetingComponent } from './closed-meeting/closed-meeting.component';

@NgModule({
  declarations: [
    ReplyComponent,
    ProposeTimeComponent,
    ClosedMeetingComponent,
  ],
  imports: [
    CommonModule,
    RepliesRoutingModule,
    NgMaterialModule,
    SharedModule,
    FormsModule,
  ],
  exports: [],
})
export class RepliesModule {}
