import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LineChartComponent } from './line-chart/line-chart.component';
import { MultiLineAreaChartComponent } from './multi-line-area-chart/multi-line-area-chart.component';
import { MultiBarChartComponent } from './multi-bar-chart/multi-bar-chart.component';
import { DashboardLineChartComponent } from './dashboard-line-chart/dashboard-line-chart.component';
import { DashboardBarChartComponent } from './dashboard-bar-chart/dashboard-bar-chart.component';

const exportedClasses = [
  LineChartComponent,
  MultiBarChartComponent,
  MultiLineAreaChartComponent,
  DashboardLineChartComponent,
  DashboardBarChartComponent,
]

@NgModule({
  declarations: exportedClasses,
  imports: [
    CommonModule
  ],
  exports: exportedClasses
})
export class ChartElementsModule { }
