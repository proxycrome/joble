import { Component } from '@angular/core';
import { IconDefinitions } from 'src/app/suite/features/shared/components/svg-icon/models';

enum InsightTypes {
  EmailFollowUp,
  CallQualification,
  MeetingScheduling,
  ConversationFlow,
  CustomerSatifaction,
}

@Component({
  selector: 'app-ai-agent-britney-insight-card',
  templateUrl: './ai-agent-britney-insight-card.component.html',
  styleUrls: ['./ai-agent-britney-insight-card.component.scss'],
})
export class AiAgentBritneyInsightCardComponent {
  public insights = [
    {
      title: 'Email Follow-ups',
      description:
        '10% more effective at crafting personalized follow-up emails',
      percent: 10,
      type: InsightTypes.EmailFollowUp,
      color: 'green',
      icon: 'envelope-at-sign' as IconDefinitions,
    },
    {
      title: 'Call Qualification',
      description: '10% better at qualifying leads during initial calls',
      percent: 10,
      type: InsightTypes.CallQualification,
      color: 'blue',
      icon: 'phone' as IconDefinitions,
    },
    {
      title: 'Meeting Scheduling',
      description: '10% more accurate in scheduling optimal meeting times',
      percent: 10,
      type: InsightTypes.MeetingScheduling,
      color: 'orange',
      icon: 'calendar' as IconDefinitions,
    },
    {
      title: 'Conversation Flow',
      description: '10% improvement in natural conversation transitions',
      percent: 10,
      type: InsightTypes.ConversationFlow,
      color: 'red',
      icon: 'list-square' as IconDefinitions,
    },
    {
      title: 'Customer Satisfaction',
      description: '10% increase in positive customer feedback scores',
      percent: 10,
      type: InsightTypes.CustomerSatifaction,
      color: 'purple',
      icon: 'star' as IconDefinitions,
    },
  ];
}
