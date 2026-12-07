import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeamSubscriptionComponent } from './team-subscription.component';

describe('TeamSubscriptionComponent', () => {
  let component: TeamSubscriptionComponent;
  let fixture: ComponentFixture<TeamSubscriptionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TeamSubscriptionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TeamSubscriptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
