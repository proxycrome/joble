import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiPhoneAgentQuickActionsComponent } from './ai-phone-agent-quick-actions.component';

describe('AiAgentBritneyQuickActionsComponent', () => {
  let component: AiPhoneAgentQuickActionsComponent;
  let fixture: ComponentFixture<AiPhoneAgentQuickActionsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AiPhoneAgentQuickActionsComponent],
    });
    fixture = TestBed.createComponent(AiPhoneAgentQuickActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
