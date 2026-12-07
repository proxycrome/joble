/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { AiOnboardingService } from './ai-onboarding.service';

describe('Service: AiOnboarding', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AiOnboardingService]
    });
  });

  it('should ...', inject([AiOnboardingService], (service: AiOnboardingService) => {
    expect(service).toBeTruthy();
  }));
});
