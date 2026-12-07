import { AfterViewInit, Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { Chart } from 'chart.js';

@Component({
  selector: 'zt-multi-line-area-chart',
  templateUrl: './multi-line-area-chart.component.html',
  styleUrls: ['./multi-line-area-chart.component.scss']
})
export class MultiLineAreaChartComponent implements OnInit, AfterViewInit, OnChanges {
  // @Input() xData = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  // @Input() yData = [20, 40, 60, 100, 140, 180, 220]
  @Input() config: any;
  @Input() analyticsData: any = {};

  private multiChart!: Chart;
  
  chartColors = ['#2D9CDB', '#F9C74F', '#D44333']
  
  constructor() { }

  ngOnInit() {}

  ngAfterViewInit() {
    // this.createLineChart();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['analyticsData']) {
      // Check if a chart instance already exists
      if (this.multiChart) {
          // If it does, destroy the existing chart
          this.multiChart.destroy();
      }
      // Recreate chart
      this.createLineChart();
    }
  }

  createLineChart() {
    const chartData: any = {
      labels: Object.keys(this.analyticsData[Object.keys(this.analyticsData)[0]]).map(key => key.slice(0, 3)),
      datasets: Object.keys(this.analyticsData).map((axisName, i) => {
        //  console.log(axisName);
        //  console.log(Object.keys(this.analyticsData));
        //  console.log(Object.keys(this.analyticsData[Object.keys(this.analyticsData)[0]]), Object.values(this.analyticsData[`${axisName}`]));
        return  {
          label: axisName,
          data: Object.values(this.analyticsData[`${axisName}`]).map((data: any) => {
            if (typeof data === 'string') return parseInt(data)
            return data
          }),
          borderColor: axisName.toLowerCase() == 'overdue' ? this.chartColors[2] : 
                        (axisName.toLowerCase() == 'completed' ? this.chartColors[0] : this.chartColors[1]),
          fill: true,
          tension: 0.4, // Update the tension value for each dataset
          pointBackgroundColor:  axisName.toLowerCase() == 'overdue' ? this.chartColors[2] : 
                                  (axisName.toLowerCase() == 'completed' ? this.chartColors[0] : this.chartColors[1]),
          pointRadius: 4,
          pointHoverRadius: 6,
          pointHitRadius: 10,
          pointBorderWidth: 1,
          pointStyle: 'circle',
          filter: 'drop-shadow(0 0 10px rgba(0, 0, 0, 0.8))',
          backgroundColor: (axisName.toLowerCase() == 'overdue' ? this.chartColors[2] : 
                            (axisName.toLowerCase() == 'completed' ? this.chartColors[0] : this.chartColors[1])) + '40'
        }
      }),
      // labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      // datasets: [
      //   {
      //     label: 'Overdue',
      //     data: [10, 30, 20, 40, 30, 50, 40, 70, 30, 20, 40, 30, 50, 40],
      //     borderColor: '#D44333',
      //     fill: true,
      //     tension: 0.4, // Update the tension value for each dataset
      //     pointBackgroundColor: '#D44333',
      //     pointRadius: 4,
      //     pointHoverRadius: 6,
      //     pointHitRadius: 10,
      //     pointBorderWidth: 1,
      //     pointStyle: 'circle',
      //     backgroundColor: '#d4433340'
      //   },
      //   {
      //     label: 'Completed',
      //     data: [20, 40, 30, 50, 40, 20, 30, 20, 40, 30, 50, 40, 20, 30,],
      //     borderColor: '#2D9CDB',
      //     fill: true,
      //     tension: 0.4, // Update the tension value for each dataset
      //     pointBackgroundColor: '#2D9CDB',
      //     pointRadius: 4,
      //     pointHoverRadius: 6,
      //     pointHitRadius: 10,
      //     pointBorderWidth: 1,
      //     pointStyle: 'circle',
      //     filter: 'drop-shadow(0 0 10px rgba(0, 0, 0, 0.8))',
      //     backgroundColor: '#2D9CDB40'
      //   },
      //   {
      //     label: 'Ongoing',
      //     data: [60, 50, 30, 20, 20, 30, 60, 60, 40, 10, 30, 60, 50, 50,],
      //     borderColor: '#F9C74F',
      //     fill: true,
      //     tension: 0.4, // Update the tension value for each dataset
      //     pointBackgroundColor: '#F9C74F',
      //     pointRadius: 4,
      //     pointHoverRadius: 6,
      //     pointHitRadius: 10,
      //     pointBorderWidth: 1,
      //     pointStyle: 'circle',
      //     filter: 'drop-shadow(0 0 10px rgba(0, 0, 0, 0.8))',
      //     backgroundColor: '#F9C74F40'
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
            display: false,
            borderColor: 'rgba(0, 0, 0, 0.2)', // Set the grid line color
            borderDash: [5, 10], // Set the border dash pattern [line length, gap length]
          },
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
          text: 'Chart.js Line Chart - Cubic interpolation mode with shaded area'
        },
        legend: {
          display: true,
          position: 'bottom' as const, // Place legend below the chart
          labels: {
            usePointStyle: true, // Use circular indicators
            boxWidth: 10, // Adjust the size of the indicator circles
            boxHeight: 10, // Adjust the size of the indicator circles
            fontSize: 14,
            generateLabels: function (chart: any) {
              // Customize the legend labels here
              const labels = Chart.defaults.plugins.legend.labels.generateLabels(chart);
    
              // Adjust the indicator size (radius) for each legend item
              labels.forEach(label => {
                label.pointStyle = 'circle'; // Change point style to circle
              });
    
              return labels;
            }
          }
        }
      },
      elements: {
        line: {
          borderWidth: 2,
          tension: 0.4, 
        }
      },
    };

    const canvas = document.getElementById('myChart') as HTMLCanvasElement;
    const ctx:any = canvas.getContext('2d');

    this.multiChart = new Chart(ctx, {
      type: 'line',
      data: chartData,
      options: chartOptions,
    });

  }
}