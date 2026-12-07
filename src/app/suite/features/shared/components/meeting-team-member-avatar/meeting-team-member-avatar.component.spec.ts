import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MeetingTeamMemberAvatarComponent } from './meeting-team-member-avatar.component';

describe('MeetingTeamMemberAvatarComponent', () => {
  let component: MeetingTeamMemberAvatarComponent;
  let fixture: ComponentFixture<MeetingTeamMemberAvatarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MeetingTeamMemberAvatarComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MeetingTeamMemberAvatarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
