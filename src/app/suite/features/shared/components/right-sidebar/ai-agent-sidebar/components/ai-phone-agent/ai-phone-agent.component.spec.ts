import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiPhoneAgentComponent } from './ai-phone-agent.component';

describe('AiAgentBritneyComponent', () => {
  let component: AiPhoneAgentComponent;
  let fixture: ComponentFixture<AiPhoneAgentComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AiPhoneAgentComponent],
    });
    fixture = TestBed.createComponent(AiPhoneAgentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
