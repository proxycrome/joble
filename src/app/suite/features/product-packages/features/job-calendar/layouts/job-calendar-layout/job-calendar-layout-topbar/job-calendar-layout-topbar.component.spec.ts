import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobCalendarLayoutTopbarComponent } from './job-calendar-layout-topbar.component';

describe('JobCalendarLayoutTopbarComponent', () => {
  let component: JobCalendarLayoutTopbarComponent;
  let fixture: ComponentFixture<JobCalendarLayoutTopbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ JobCalendarLayoutTopbarComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobCalendarLayoutTopbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
