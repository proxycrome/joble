import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, Input, ViewChild } from '@angular/core';
import { ChartConfiguration, ChartTypeRegistry , registerables} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Chart} from 'chart.js/auto';

@Component({
  selector: 'zt-line-chart',
  templateUrl: './line-chart.component.html',
  styleUrls: ['./line-chart.component.scss']
})
export class LineChartComponent implements AfterViewInit { 
  @Input() xData = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul']
  @Input() yData = [20, 40, 60, 100, 140, 180, 220]
  @Input() config: any;
  @Input() analyticsData: any = {};

  chartColors = ['#D44333', '#0E8D45']
  
  constructor() { }

  ngOnInit() {}

  ngAfterViewInit() {
    this.createLineChart();
  }

  createLineChart() {
    const chartData: any = {
      labels: Object.keys(this.analyticsData[Object.keys(this.analyticsData)[0]]),
      datasets: Object.keys(this.analyticsData).map((axisName, i) => {
         console.log(axisName);
         console.log(Object.keys(this.analyticsData));
         console.log(Object.keys(this.analyticsData[Object.keys(this.analyticsData)[0]]), Object.values(this.analyticsData[`${axisName}`]));
        return  {
          label: axisName,
          data: Object.values(this.analyticsData[`${axisName}`]).map((data: any) => {
            if (typeof data === 'string') return parseInt(data)
            return data
          }),
          borderColor: this.chartColors[this.chartColors.length + 1 % (i + 1)],
          fill: false,
          tension: 0.4, // Update the tension value for each dataset
          pointBackgroundColor: this.chartColors[this.chartColors.length + 1 % (i + 1)],
          pointRadius: 0,
          pointHoverRadius: 6,
          pointHitRadius: 10,
          pointBorderWidth: 1,
          pointStyle: 'circle',
        }
      }),
      // datasets: [
      //   {
      //     label: 'Overdue To-dos',
      //     data: [10, 30, 20, 40, 30, 50, 40],
      //     borderColor: '#D44333',
      //     fill: false,
      //     tension: 0.4, // Update the tension value for each dataset
      //     pointBackgroundColor: '#D44333',
      //     pointRadius: 0,
      //     pointHoverRadius: 6,
      //     pointHitRadius: 10,
      //     pointBorderWidth: 1,
      //     pointStyle: 'circle',
      //   },
      //   {
      //     label: 'Completed To-dos',
      //     data: [20, 40, 30, 50, 40, 60, 50],
      //     borderColor: '#0E8D45',
      //     fill: false,
      //     tension: 0.4, // Update the tension value for each dataset
      //     pointBackgroundColor: '#0E8D45',
      //     pointRadius: 0,
      //     pointHoverRadius: 6,
      //     pointHitRadius: 10,
      //     pointBorderWidth: 1,
      //     pointStyle: 'circle',
      //     filter: 'drop-shadow(0 0 10px rgba(0, 0, 0, 0.8))'
      //   }
      // ]
    };

    const chartOptions = {
      responsive: true,
      interaction: {
        intersect: false,
      },
      maintainAspectRatio: false,
      scales: {
        x: {
          beginAtZero: true, // Start the x-axis at zero
          grid: {
            display: false
          }
        },
        y: {
          grid: {
            display: true
          }
        }
      },
      plugins: {
        title: {
          display: false,
          text: 'Chart.js Line Chart - Cubic interpolation mode'
        },
        legend: {
          position: 'bottom' as const,
          display: true,
          labels: {
            usePointStyle: true, // Use point style for legend indicator
            pointStyle: 'rect', // Customize the point style shape (e.g., 'circle', 'triangle', 'rect', etc.)
            boxWidth: 15, 
            boxHeight: 15, 
            padding: 10, 
            borderRadius: 8,
            fontSize: 14
            // generateLabels: function(chart: any) {
            //   // Custom label generation logic (if needed)
            // }
          }
        }
      },
      elements: {
        line: {
          borderWidth: 2,
          tension: 0.4, 
        }
      },
      // layout: {
      //   padding: {
      //     top: 20 // Adjust the bottom padding to make space for the legends
      //   }
      // },
    };

    const canvas = document.getElementById('myChart') as HTMLCanvasElement;
    const ctx:any = canvas.getContext('2d');

    new Chart(ctx, {
      type: 'line',
      data: chartData,
      options: chartOptions
    });

    // canvas.style.filter = 'drop-shadow(0 0 10px rgba(0, 0, 0, 0.8))';
    // canvas.da
    // canvas.style.boxShadow = '0 0 20px rgba(0, 0, 0, 0.5)';
    // canvas.style.borderRadius = '5px';
  }
}