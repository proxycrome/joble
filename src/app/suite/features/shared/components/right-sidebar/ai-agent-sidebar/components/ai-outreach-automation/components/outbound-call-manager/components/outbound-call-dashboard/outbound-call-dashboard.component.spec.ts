import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OutboundCallDashboardComponent } from './outbound-call-dashboard.component';

describe('OutboundCallDashboardComponent', () => {
  let component: OutboundCallDashboardComponent;
  let fixture: ComponentFixture<OutboundCallDashboardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [OutboundCallDashboardComponent]
    });
    fixture = TestBed.createComponent(OutboundCallDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
