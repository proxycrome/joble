import { Component, OnInit } from '@angular/core';
import { AiOnboardingService } from 'src/app/suite/features/shared/services/ai-onboarding.service';

@Component({
  selector: 'app-ai-onboarding',
  templateUrl: './ai-onboarding.component.html',
  styleUrls: ['./ai-onboarding.component.scss'],
})
export class AiOnboardingComponent implements OnInit {
  currentStep = 0;

  constructor(private aiOnboardingService: AiOnboardingService) {
    this.aiOnboardingService.stepChanged$.subscribe((step: number) => {
      this.currentStep = step;
    });
  }

  ngOnInit(): void {}

  next(): void {
    this.currentStep++;
    this.aiOnboardingService.changeStep(this.currentStep);
  }

  previous(): void {
    this.currentStep--;
    this.aiOnboardingService.changeStep(this.currentStep);
  }

  skip(): void {
    this.currentStep = 0;
    this.aiOnboardingService.changeStep(this.currentStep);
    this.aiOnboardingService.changeCustomizationStep(1);
  }
}
