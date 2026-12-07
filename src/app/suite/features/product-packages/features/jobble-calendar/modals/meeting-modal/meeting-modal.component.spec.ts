import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MeetingModalComponent } from './meeting-modal.component';

describe('MeetingModalComponent', () => {
  let component: MeetingModalComponent;
  let fixture: ComponentFixture<MeetingModalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MeetingModalComponent]
    });
    fixture = TestBed.createComponent(MeetingModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
