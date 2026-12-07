import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiAgentBritneyInsightCardComponent } from './ai-agent-britney-insight-card.component';

describe('AiAgentBritneyInsightCardComponent', () => {
  let component: AiAgentBritneyInsightCardComponent;
  let fixture: ComponentFixture<AiAgentBritneyInsightCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AiAgentBritneyInsightCardComponent]
    });
    fixture = TestBed.createComponent(AiAgentBritneyInsightCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
