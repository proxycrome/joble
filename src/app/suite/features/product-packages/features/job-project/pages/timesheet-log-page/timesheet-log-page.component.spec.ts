import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimesheetLogPageComponent } from './timesheet-log-page.component';

describe('TimesheetLogPageComponent', () => {
  let component: TimesheetLogPageComponent;
  let fixture: ComponentFixture<TimesheetLogPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TimesheetLogPageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TimesheetLogPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
