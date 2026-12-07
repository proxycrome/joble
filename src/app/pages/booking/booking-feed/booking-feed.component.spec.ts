import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookingFeedComponent } from './booking-feed.component';

describe('BookingFeedComponent', () => {
  let component: BookingFeedComponent;
  let fixture: ComponentFixture<BookingFeedComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [BookingFeedComponent]
    });
    fixture = TestBed.createComponent(BookingFeedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
