import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiAgentBritneyDashboardComponent } from './ai-agent-britney-dashboard.component';

describe('AiAgentBritneyDashboardComponent', () => {
  let component: AiAgentBritneyDashboardComponent;
  let fixture: ComponentFixture<AiAgentBritneyDashboardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AiAgentBritneyDashboardComponent]
    });
    fixture = TestBed.createComponent(AiAgentBritneyDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
