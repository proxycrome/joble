import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiAgentBritneyCallDetailsComponent } from './ai-agent-britney-call-details.component';

describe('AiAgentBritneyCallDetailsComponent', () => {
  let component: AiAgentBritneyCallDetailsComponent;
  let fixture: ComponentFixture<AiAgentBritneyCallDetailsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AiAgentBritneyCallDetailsComponent]
    });
    fixture = TestBed.createComponent(AiAgentBritneyCallDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
