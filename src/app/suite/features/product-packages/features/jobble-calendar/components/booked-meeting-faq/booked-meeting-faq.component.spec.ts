import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookedMeetingFaqComponent } from './booked-meeting-faq.component';

describe('BookedMeetingFaqComponent', () => {
  let component: BookedMeetingFaqComponent;
  let fixture: ComponentFixture<BookedMeetingFaqComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [BookedMeetingFaqComponent]
    });
    fixture = TestBed.createComponent(BookedMeetingFaqComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
