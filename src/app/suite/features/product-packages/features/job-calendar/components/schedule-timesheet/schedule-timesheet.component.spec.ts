import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ScheduleTimesheetComponent } from './schedule-timesheet.component';

describe('ScheduleTimesheetComponent', () => {
  let component: ScheduleTimesheetComponent;
  let fixture: ComponentFixture<ScheduleTimesheetComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ScheduleTimesheetComponent]
    });
    fixture = TestBed.createComponent(ScheduleTimesheetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
