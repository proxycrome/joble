import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobbleCalendarComponent } from './jobble-calendar-page.component';

describe('JobbleCalendarComponent', () => {
  let component: JobbleCalendarComponent;
  let fixture: ComponentFixture<JobbleCalendarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ JobbleCalendarComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobbleCalendarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
