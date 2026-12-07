import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiAgentBritneyMetricCardComponent } from './ai-agent-britney-metric-card.component';

describe('AiAgentBritneyMetricCardComponent', () => {
  let component: AiAgentBritneyMetricCardComponent;
  let fixture: ComponentFixture<AiAgentBritneyMetricCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AiAgentBritneyMetricCardComponent]
    });
    fixture = TestBed.createComponent(AiAgentBritneyMetricCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
