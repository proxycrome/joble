/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { AiOnboardingStep2Component } from './ai-onboarding-step2.component';

describe('AiOnboardingStep2Component', () => {
  let component: AiOnboardingStep2Component;
  let fixture: ComponentFixture<AiOnboardingStep2Component>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AiOnboardingStep2Component ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AiOnboardingStep2Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
