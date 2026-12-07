import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OutreachAutomationQuickActionsComponent } from './outreach-automation-quick-actions.component';

describe('OutreachAutomationQuickActionsComponent', () => {
  let component: OutreachAutomationQuickActionsComponent;
  let fixture: ComponentFixture<OutreachAutomationQuickActionsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [OutreachAutomationQuickActionsComponent]
    });
    fixture = TestBed.createComponent(OutreachAutomationQuickActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
