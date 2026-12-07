import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeamDoughnutChartTwoComponent } from './team-doughnut-chart-two.component';

describe('TeamDoughnutChartTwoComponent', () => {
  let component: TeamDoughnutChartTwoComponent;
  let fixture: ComponentFixture<TeamDoughnutChartTwoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TeamDoughnutChartTwoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TeamDoughnutChartTwoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
