import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExternalMeetingDashboardPageComponent } from './external-meeting-dashboard-page.component';

describe('ExternalMeetingDashboardPageComponent', () => {
  let component: ExternalMeetingDashboardPageComponent;
  let fixture: ComponentFixture<ExternalMeetingDashboardPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ExternalMeetingDashboardPageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExternalMeetingDashboardPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
