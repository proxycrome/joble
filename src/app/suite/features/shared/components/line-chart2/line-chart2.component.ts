import { AfterViewInit, Component, OnChanges, SimpleChanges } from '@angular/core';
import { Chart } from 'chart.js';

@Component({
  selector: 'app-line-chart2',
  templateUrl: './line-chart2.component.html',
  styleUrls: ['./line-chart2.component.scss']
})
export class LineChart2Component implements AfterViewInit, OnChanges {

  chart: any;
  datapoints = [0, 2.5, 5, 7.5, 10, 12.5];

  data = {
    labels: ['Mon', 'Tue', 'Wed', 'Thur', 'Fri'],
    datasets: [
      {
        label: 'Cubic interpolation (monotone)',
        data: [0, 1, 2.5, 2, 11],
        borderColor: 'red',
        fill: false,
        cubicInterpolationMode: 'monotone',
        tension: 0.4
      }, 
      {
        label: 'Cubic interpolation',
        data: [5, 2, 4, 1, 1],
        borderColor: 'blue',
        fill: false,
        tension: 0.4
      }, 
      {
        label: 'Linear interpolation (default)',
        data: this.datapoints,
        borderColor: 'green',
        fill: false
      },

      {
        label: 'Linear interpolation (default)',
        data: [1.5, 2.5, 4, 5, 0],
        borderColor: 'black',
        fill: false
      }
    ]
  };

  constructor() {}

  ngAfterViewInit(): void {
    this.createChart()
    this.updateChart()
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.updateChart()
  }

  updateChart() {
    if(this.chart) {      
      this.chart.update();
    }
  }

  createChart() {

    const config: any = {
      type: 'line',
      data: this.data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          title: {
            display: false,
          }
        },
        interaction: {
          intersect: false,
        },
        scales: {
          y: {
              max: 12.5,
              min: 0,
              ticks: {
                  stepSize: 0.5
              }
          }
        }
      },
    };

    this.chart = new Chart("line-chart", config);
  }
}
