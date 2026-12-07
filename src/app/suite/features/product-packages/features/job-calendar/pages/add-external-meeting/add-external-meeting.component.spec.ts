import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddExternalMeetingComponent } from './add-external-meeting.component';

describe('AddExternalMeetingComponent', () => {
  let component: AddExternalMeetingComponent;
  let fixture: ComponentFixture<AddExternalMeetingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddExternalMeetingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddExternalMeetingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
