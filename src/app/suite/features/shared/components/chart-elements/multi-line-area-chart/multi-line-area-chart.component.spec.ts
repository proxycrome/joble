import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiLineAreaChartComponent } from './multi-line-area-chart.component';

describe('MultiLineAreaChartComponent', () => {
  let component: MultiLineAreaChartComponent;
  let fixture: ComponentFixture<MultiLineAreaChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MultiLineAreaChartComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MultiLineAreaChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
