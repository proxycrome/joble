import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  AiPhoneActivity,
  AiPhoneActivityStatus,
  AiPhoneActivityType,
} from 'src/app/suite/features/shared/models/ai-agent';

@Component({
  selector: 'app-call-activity-card',
  templateUrl: './call-activity-card.component.html',
  styleUrls: ['./call-activity-card.component.scss'],
})
export class CallActivityCardComponent implements OnInit {
  @Input({ required: true }) activity!: AiPhoneActivity;
  public statusBadge = '';
  public typeBadge = '';
  public AiPhoneActivityStatus = AiPhoneActivityStatus;

  constructor(private readonly router: Router) {}

  ngOnInit(): void {
    this.setStatusBadge();
    this.setTypeBadge();
  }

  setStatusBadge() {
    switch (this.activity.Status) {
      case AiPhoneActivityStatus.FollowRequired:
        this.statusBadge = 'badge-orange';
        break;
      case AiPhoneActivityStatus.MeetingScheduled:
        this.statusBadge = 'badge-blue';
        break;
      case AiPhoneActivityStatus.NoAnswer:
        this.statusBadge = 'badge-red';
        break;
      case AiPhoneActivityStatus.TransferredToHuman:
        this.statusBadge = 'badge-purple';
        break;
    }
  }

  setTypeBadge() {
    switch (this.activity.ActivityType) {
      case AiPhoneActivityType.AIInBound:
        this.typeBadge = 'badge-orange';
        break;
      case AiPhoneActivityType.AIOutBound:
        this.typeBadge = 'badge-blue';
        break;
      case AiPhoneActivityType.MyOutBound:
        this.typeBadge = 'badge-green';
        break;
    }
  }

  viewDetails() {
    this.router.navigateByUrl(`/suite/pkg/ai-agents/britney/call/123`);
  }
}
