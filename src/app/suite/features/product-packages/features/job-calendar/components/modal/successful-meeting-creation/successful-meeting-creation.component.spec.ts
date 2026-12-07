import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuccessfulMeetingCreationComponent } from './successful-meeting-creation.component';

describe('SuccessfulMeetingCreationComponent', () => {
  let component: SuccessfulMeetingCreationComponent;
  let fixture: ComponentFixture<SuccessfulMeetingCreationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SuccessfulMeetingCreationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SuccessfulMeetingCreationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
