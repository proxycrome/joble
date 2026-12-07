import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MeetingAgendaPageComponent } from './meeting-agenda-page.component';

describe('MeetingAgendaPageComponent', () => {
  let component: MeetingAgendaPageComponent;
  let fixture: ComponentFixture<MeetingAgendaPageComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MeetingAgendaPageComponent]
    });
    fixture = TestBed.createComponent(MeetingAgendaPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
