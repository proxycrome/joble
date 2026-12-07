import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobCalendarLayoutComponent } from './job-calendar-layout.component';

describe('JobCalendarLayoutComponent', () => {
  let component: JobCalendarLayoutComponent;
  let fixture: ComponentFixture<JobCalendarLayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ JobCalendarLayoutComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobCalendarLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
