import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeamMemberAvatarStackComponent } from './team-member-avatar-stack.component';

describe('TeamMemberAvatarStackComponent', () => {
  let component: TeamMemberAvatarStackComponent;
  let fixture: ComponentFixture<TeamMemberAvatarStackComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TeamMemberAvatarStackComponent]
    });
    fixture = TestBed.createComponent(TeamMemberAvatarStackComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
