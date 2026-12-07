import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiOutreachAutomationComponent } from './ai-outreach-automation.component';

describe('AiOutreachAutomationComponent', () => {
  let component: AiOutreachAutomationComponent;
  let fixture: ComponentFixture<AiOutreachAutomationComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AiOutreachAutomationComponent]
    });
    fixture = TestBed.createComponent(AiOutreachAutomationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
