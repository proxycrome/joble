import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MeetingNoteCardComponent } from './meeting-note-card.component';

describe('MeetingNoteCardComponent', () => {
  let component: MeetingNoteCardComponent;
  let fixture: ComponentFixture<MeetingNoteCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MeetingNoteCardComponent]
    });
    fixture = TestBed.createComponent(MeetingNoteCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
