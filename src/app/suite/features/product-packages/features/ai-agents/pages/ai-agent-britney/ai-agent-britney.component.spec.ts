import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiAgentBritneyComponent } from './ai-agent-britney.component';

describe('AiAgentBritneyComponent', () => {
  let component: AiAgentBritneyComponent;
  let fixture: ComponentFixture<AiAgentBritneyComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AiAgentBritneyComponent]
    });
    fixture = TestBed.createComponent(AiAgentBritneyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
