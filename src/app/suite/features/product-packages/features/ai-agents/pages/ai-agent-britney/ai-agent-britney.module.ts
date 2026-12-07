import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AiAgentBritneyDashboardComponent } from './components/ai-agent-britney-dashboard/ai-agent-britney-dashboard.component';
import { FormElementsModule } from 'src/app/suite/features/shared/components/form-elements/form-elements.module';
import { CallActivityCardComponent } from './components/call-activity-card/call-activity-card.component';
import { AvatarModule } from '../../../../../shared/components/avatar/avatar.module';
import { DateFormatPipe } from 'src/app/suite/features/shared/pipes/date-format.pipe';
import { SvgIconComponent } from '../../../../../shared/components/svg-icon/svg-icon.component';
import { AiAgentBritneyMetricCardComponent } from './components/ai-agent-britney-metric-card/ai-agent-britney-metric-card.component';
import { AiAgentBritneyInsightCardComponent } from './components/ai-agent-britney-insight-card/ai-agent-britney-insight-card.component';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { CampaignActivityCardComponent } from './components/campaign-activity-card/campaign-activity-card.component';
import { CollapseComponent } from '../../../../../shared/components/collapse/collapse.component';

@NgModule({
  declarations: [
    AiAgentBritneyDashboardComponent,
    CallActivityCardComponent,
    AiAgentBritneyMetricCardComponent,
    AiAgentBritneyInsightCardComponent,
    CampaignActivityCardComponent,
  ],
  exports: [
    AiAgentBritneyDashboardComponent,
    CallActivityCardComponent,
    AiAgentBritneyMetricCardComponent,
    AiAgentBritneyInsightCardComponent,
  ],
  imports: [
    CommonModule,
    FormElementsModule,
    AvatarModule,
    DateFormatPipe,
    SvgIconComponent,
    MatProgressBarModule,
    CollapseComponent,
  ],
})
export class AiAgentBritneyModule {}
