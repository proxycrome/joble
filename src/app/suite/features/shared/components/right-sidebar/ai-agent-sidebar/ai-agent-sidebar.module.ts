import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AiAgentSidebarComponent } from './ai-agent-sidebar.component';
import { SvgIconComponent } from '../../svg-icon/svg-icon.component';
import { AvatarModule } from '../../avatar/avatar.module';
import { AiPhoneAgentComponent } from './components/ai-phone-agent/ai-phone-agent.component';
import { AiPhoneAgentQuickActionsComponent } from './components/ai-phone-agent-quick-actions/ai-phone-agent-quick-actions.component';
import { AiPhoneModule } from './components/ai-phone/ai-phone.module';
import { AiOutreachAutomationModule } from './components/ai-outreach-automation/ai-outreach-automation.module';
import { AiCallModule } from './components/ai-call/ai-call.module';

@NgModule({
  declarations: [
    AiAgentSidebarComponent,
    AiPhoneAgentComponent,
    AiPhoneAgentQuickActionsComponent,
  ],
  exports: [AiAgentSidebarComponent],
  imports: [
    CommonModule,
    SvgIconComponent,
    AvatarModule,
    AiPhoneModule,
    AiOutreachAutomationModule,
    AiCallModule,
  ],
})
export class AiAgentSidebarModule {}
