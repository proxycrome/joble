import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardBarChartComponent } from './dashboard-bar-chart.component';

describe('DashboardBarChartComponent', () => {
  let component: DashboardBarChartComponent;
  let fixture: ComponentFixture<DashboardBarChartComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DashboardBarChartComponent]
    });
    fixture = TestBed.createComponent(DashboardBarChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
