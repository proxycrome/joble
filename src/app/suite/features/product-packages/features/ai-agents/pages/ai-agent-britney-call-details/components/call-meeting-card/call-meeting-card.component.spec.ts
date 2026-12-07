import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CallMeetingCardComponent } from './call-meeting-card.component';

describe('CallMeetingCardComponent', () => {
  let component: CallMeetingCardComponent;
  let fixture: ComponentFixture<CallMeetingCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CallMeetingCardComponent]
    });
    fixture = TestBed.createComponent(CallMeetingCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
