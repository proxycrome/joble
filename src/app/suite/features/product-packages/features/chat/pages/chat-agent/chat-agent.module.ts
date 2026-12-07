import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserMessageComponent } from './components/user-message/user-message.component';
import { AgentMessageComponent } from './components/agent-message/agent-message.component';
import { SvgIconComponent } from 'src/app/suite/features/shared/components/svg-icon/svg-icon.component';
import { AvatarModule } from 'src/app/suite/features/shared/components/avatar/avatar.module';
import { SafePipe } from 'src/app/suite/features/shared/pipes/safe.pipe';

@NgModule({
  declarations: [UserMessageComponent, AgentMessageComponent],
  exports: [UserMessageComponent, AgentMessageComponent],
  imports: [CommonModule, SvgIconComponent, AvatarModule, SafePipe],
})
export class ChatAgentModule {}
