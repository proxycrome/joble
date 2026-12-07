import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MeetingSelectionComponent } from './meeting-selection.component';

describe('MeetingSelectionComponent', () => {
  let component: MeetingSelectionComponent;
  let fixture: ComponentFixture<MeetingSelectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MeetingSelectionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MeetingSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
