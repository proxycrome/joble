import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportDashboardPageComponent } from './report-dashboard-page.component';

describe('ReportDashboardPageComponent', () => {
  let component: ReportDashboardPageComponent;
  let fixture: ComponentFixture<ReportDashboardPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReportDashboardPageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReportDashboardPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
