import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CallMeetingCardComponent } from './components/call-meeting-card/call-meeting-card.component';
import { CallTodoCardComponent } from './components/call-todo-card/call-todo-card.component';
import { DateFormatPipe } from 'src/app/suite/features/shared/pipes/date-format.pipe';
import { SvgIconComponent } from 'src/app/suite/features/shared/components/svg-icon/svg-icon.component';
import { AvatarModule } from 'src/app/suite/features/shared/components/avatar/avatar.module';

@NgModule({
  declarations: [CallMeetingCardComponent, CallTodoCardComponent],
  exports: [CallMeetingCardComponent, CallTodoCardComponent],
  imports: [CommonModule, DateFormatPipe, SvgIconComponent, AvatarModule],
})
export class AiAgentBritneyCallDetailsModule {}
