import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeamDoughnutChartComponent } from './team-doughnut-chart.component';

describe('TeamDoughnutChartComponent', () => {
  let component: TeamDoughnutChartComponent;
  let fixture: ComponentFixture<TeamDoughnutChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TeamDoughnutChartComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TeamDoughnutChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
