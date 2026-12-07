import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddCalendarMeetingComponent } from './add-calendar-meeting.component';

describe('AddCalendarMeetingComponent', () => {
  let component: AddCalendarMeetingComponent;
  let fixture: ComponentFixture<AddCalendarMeetingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddCalendarMeetingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddCalendarMeetingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
