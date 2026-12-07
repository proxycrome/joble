import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiAgentSidebarComponent } from './ai-agent-sidebar.component';

describe('AiAgentSidebarComponent', () => {
  let component: AiAgentSidebarComponent;
  let fixture: ComponentFixture<AiAgentSidebarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AiAgentSidebarComponent],
    });
    fixture = TestBed.createComponent(AiAgentSidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
