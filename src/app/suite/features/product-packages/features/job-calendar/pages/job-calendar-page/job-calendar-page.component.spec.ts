import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobCalendarPageComponent } from './job-calendar-page.component';

describe('JobCalendarComponent', () => {
  let component: JobCalendarPageComponent;
  let fixture: ComponentFixture<JobCalendarPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [JobCalendarPageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(JobCalendarPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
