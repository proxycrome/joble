import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimesheetDashboardPageComponent } from './timesheet-dashboard-page.component';

describe('TimesheetDashboardPageComponent', () => {
  let component: TimesheetDashboardPageComponent;
  let fixture: ComponentFixture<TimesheetDashboardPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TimesheetDashboardPageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TimesheetDashboardPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
