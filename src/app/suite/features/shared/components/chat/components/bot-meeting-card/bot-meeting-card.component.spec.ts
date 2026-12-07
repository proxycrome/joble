import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BotMeetingCardComponent } from './bot-meeting-card.component';

describe('BotMeetingCardComponent', () => {
  let component: BotMeetingCardComponent;
  let fixture: ComponentFixture<BotMeetingCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [BotMeetingCardComponent]
    });
    fixture = TestBed.createComponent(BotMeetingCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
