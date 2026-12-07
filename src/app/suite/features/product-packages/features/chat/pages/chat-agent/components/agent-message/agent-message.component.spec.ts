import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgentMessageComponent } from './agent-message.component';

describe('AgentMessageComponent', () => {
  let component: AgentMessageComponent;
  let fixture: ComponentFixture<AgentMessageComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AgentMessageComponent]
    });
    fixture = TestBed.createComponent(AgentMessageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
