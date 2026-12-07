import { Component } from '@angular/core';
import {
  AiPhoneActivityStatus,
  AiPhoneActivityType,
} from 'src/app/suite/features/shared/models/ai-agent';

@Component({
  selector: 'app-campaign-activity-card',
  templateUrl: './campaign-activity-card.component.html',
  styleUrls: ['./campaign-activity-card.component.scss'],
})
export class CampaignActivityCardComponent {
  public campaignActivity = {
    Id: '1',
    Name: 'Campaign 1',
    Activities: [],
  };

  public isCollapsed = false;
}
