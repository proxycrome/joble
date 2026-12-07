/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DebugElement } from '@angular/core';

import { AiOnboardingStep1Component } from './ai-onboarding-step1.component';

describe('AiOnboardingStep1Component', () => {
  let component: AiOnboardingStep1Component;
  let fixture: ComponentFixture<AiOnboardingStep1Component>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AiOnboardingStep1Component ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AiOnboardingStep1Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
