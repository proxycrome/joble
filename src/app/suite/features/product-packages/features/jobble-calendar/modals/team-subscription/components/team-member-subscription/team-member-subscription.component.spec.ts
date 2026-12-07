import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeamMemberSubscriptionComponent } from './team-member-subscription.component';

describe('TeamMemberSubscriptionComponent', () => {
  let component: TeamMemberSubscriptionComponent;
  let fixture: ComponentFixture<TeamMemberSubscriptionComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TeamMemberSubscriptionComponent]
    });
    fixture = TestBed.createComponent(TeamMemberSubscriptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
