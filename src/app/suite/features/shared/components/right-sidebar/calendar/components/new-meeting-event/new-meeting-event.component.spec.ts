import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewMeetingEventComponent } from './new-meeting-event.component';

describe('NewMeetingEventComponent', () => {
  let component: NewMeetingEventComponent;
  let fixture: ComponentFixture<NewMeetingEventComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [NewMeetingEventComponent]
    });
    fixture = TestBed.createComponent(NewMeetingEventComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
