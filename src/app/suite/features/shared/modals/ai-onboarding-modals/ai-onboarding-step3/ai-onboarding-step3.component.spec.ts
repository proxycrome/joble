/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { AiOnboardingStep3Component } from './ai-onboarding-step3.component';

describe('AiOnboardingStep3Component', () => {
  let component: AiOnboardingStep3Component;
  let fixture: ComponentFixture<AiOnboardingStep3Component>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AiOnboardingStep3Component ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AiOnboardingStep3Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
