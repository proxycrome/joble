import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditExternalBookedMeetingComponent } from './edit-external-booked-meeting.component';

describe('EditExternalBookedMeetingComponent', () => {
  let component: EditExternalBookedMeetingComponent;
  let fixture: ComponentFixture<EditExternalBookedMeetingComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [EditExternalBookedMeetingComponent]
    });
    fixture = TestBed.createComponent(EditExternalBookedMeetingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
