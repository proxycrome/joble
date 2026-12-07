import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateRoundRobinMeetingComponent } from './create-round-robin-meeting.component';

describe('CreateRoundRobinMeetingComponent', () => {
  let component: CreateRoundRobinMeetingComponent;
  let fixture: ComponentFixture<CreateRoundRobinMeetingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateRoundRobinMeetingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateRoundRobinMeetingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
