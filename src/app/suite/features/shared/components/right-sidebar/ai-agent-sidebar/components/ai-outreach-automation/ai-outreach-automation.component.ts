import { Component, EventEmitter, Output } from '@angular/core';
import { AiOutreachAutomationViews } from 'src/app/suite/features/shared/models/ai-agent';

@Component({
  selector: 'app-ai-outreach-automation',
  templateUrl: './ai-outreach-automation.component.html',
  styleUrls: ['./ai-outreach-automation.component.scss'],
})
export class AiOutreachAutomationComponent {
  @Output() goBack = new EventEmitter<void>();

  public view: AiOutreachAutomationViews = AiOutreachAutomationViews.Main;
  public AiOutreachAutomationViews = AiOutreachAutomationViews;

  constructor() {}

  setView(view: AiOutreachAutomationViews) {
    this.view = view;
  }

  backToMain() {
    this.setView(AiOutreachAutomationViews.Main);
  }

  onGoBack() {
    this.goBack.emit();
  }
}
