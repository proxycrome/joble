import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeamMateSchedulePageComponent } from './team-mate-schedule-page.component';

describe('TeamMateSchedulePageComponent', () => {
  let component: TeamMateSchedulePageComponent;
  let fixture: ComponentFixture<TeamMateSchedulePageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TeamMateSchedulePageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TeamMateSchedulePageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
