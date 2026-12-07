import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OutreachAutomationQuickActionsComponent } from './components/outreach-automation-quick-actions/outreach-automation-quick-actions.component';
import { AiOutreachAutomationComponent } from './ai-outreach-automation.component';
import { SvgIconComponent } from '../../../../svg-icon/svg-icon.component';
import { ContactManagerModule } from './components/contact-manager/contact-manager.module';
import { OutboundCallManagerModule } from './components/outbound-call-manager/outbound-call-manager.module';

@NgModule({
  declarations: [
    AiOutreachAutomationComponent,
    OutreachAutomationQuickActionsComponent,
  ],
  exports: [AiOutreachAutomationComponent],
  imports: [
    CommonModule,
    SvgIconComponent,
    ContactManagerModule,
    OutboundCallManagerModule,
  ],
})
export class AiOutreachAutomationModule {}
