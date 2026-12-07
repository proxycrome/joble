import { Component, EventEmitter, Output } from '@angular/core';
import { AiOutreachAutomationViews } from 'src/app/suite/features/shared/models/ai-agent';

interface OutreachAutomationQuickAction {
  title: string;
  view: AiOutreachAutomationViews;
}

@Component({
  selector: 'app-outreach-automation-quick-actions',
  templateUrl: './outreach-automation-quick-actions.component.html',
  styleUrls: ['./outreach-automation-quick-actions.component.scss'],
})
export class OutreachAutomationQuickActionsComponent {
  @Output() goBack = new EventEmitter<void>();
  @Output() select = new EventEmitter<AiOutreachAutomationViews>();
  public actions: OutreachAutomationQuickAction[] = [
    { title: 'Manage contacts', view: AiOutreachAutomationViews.Contacts },
    {
      title: 'AI outbound calls',
      view: AiOutreachAutomationViews.OutboundCalls,
    },
  ];

  onSelect(view: AiOutreachAutomationViews) {
    this.select.emit(view);
  }

  onGoBack() {
    this.goBack.emit();
  }
}
