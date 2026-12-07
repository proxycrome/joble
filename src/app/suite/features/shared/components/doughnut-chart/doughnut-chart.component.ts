import { AfterContentChecked, AfterViewInit, Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { Chart } from 'chart.js';

@Component({
  selector: 'app-doughnut-chart',
  templateUrl: './doughnut-chart.component.html',
  styleUrls: ['./doughnut-chart.component.scss']
})
export class DoughnutChartComponent implements OnDestroy, AfterViewInit, OnChanges {

  @Input()
  width: string = '160px';

  @Input()
  height: string = '160px';

  @Input()
  labels: any[] = [];

  @Input()
  data: any[] = [];

  @Input()
  background: any[] = ['#7C4B10', '#FBCA90', '#FDEAD3'];

  @Input()
  options = {
    aspectRatio: 1,
    responsive: true,
    cutout: '80%',
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: false
      },
    },
    elements: {
      arc: {
        borderWidth: 0
      }
    },
  };

  chart: any;
  payload = {
    labels: this.labels,
    datasets: [{
      data: this.data,
      backgroundColor: this.background
    }],
  };

  constructor() {}

  ngAfterViewInit(): void {
    this.createChart()
    this.updateChart()
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.updateChart()
  }

  createChart() {
    this.chart = new Chart("doughnut-chart", {
      type: 'doughnut',
      data: this.payload,
      options: this.options
    });
  }

  updateChart() {
    if(this.chart) {      
      this.payload.labels = this.labels;
      this.payload.datasets = [
        {
          data: this.data,
          backgroundColor: this.background
        }
      ]
      this.chart.update();
    }
  }
  
  ngOnDestroy(): void {
    this.chart = null;
  }
}
