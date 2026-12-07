import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExternalMeetingCardComponent } from './external-meeting-card.component';

describe('ExternalMeetingCardComponent', () => {
  let component: ExternalMeetingCardComponent;
  let fixture: ComponentFixture<ExternalMeetingCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ExternalMeetingCardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExternalMeetingCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
