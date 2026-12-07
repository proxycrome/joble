import { setProjectRate } from './../../../../../../store-core/store/project.store/project.actions';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Eye } from '../../../models/ai-models/eye';
import { AiOnboardingService } from '../../../services/ai-onboarding.service';
import { UiStateService } from '../../../services/ui-state.service';

@Component({
  selector: 'app-ai-onboarding-step3',
  templateUrl: './ai-onboarding-step3.component.html',
  styleUrls: ['./ai-onboarding-step3.component.scss']
})
export class AiOnboardingStep3Component implements OnInit {
  @Output() skipClicked = new EventEmitter<void>();
  @Output() previousClicked = new EventEmitter<void>();
  currentCustomizationStep!: number;




  constructor(
    private aiOnboardingService: AiOnboardingService,
    private ui: UiStateService
  ) {
    this.aiOnboardingService.customizationStepChanged$.subscribe((step: number) => {
      this.currentCustomizationStep= step;
    });
  }

  ngOnInit() {
  }

  skip(): void {
    this.skipClicked.emit();
    this.ui.changeIsFloatingChartOpen(false);
    return
  }

  next(): void {
    this.currentCustomizationStep++;
    this.aiOnboardingService.changeCustomizationStep(this.currentCustomizationStep);
  }

  previous(): void {
    this.previousClicked.emit();
  }

  changeStep(step: number) {
    this.aiOnboardingService.changeCustomizationStep(step);
  }

}
