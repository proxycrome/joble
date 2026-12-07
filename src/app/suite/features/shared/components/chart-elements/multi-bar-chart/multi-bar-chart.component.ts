import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { Chart } from 'chart.js';
import { getRandomColor } from '../../../helpers/functions.helpers';

@Component({
  selector: 'zt-multi-bar-chart',
  templateUrl: './multi-bar-chart.component.html',
  styleUrls: ['./multi-bar-chart.component.scss']
})
export class MultiBarChartComponent implements OnChanges {
  // projectData: any[] = [
  //   {
  //     label: 'Project 1',
  //     data: [10, 20, 30, 40, 50, 60, 70, 80, 70, 60, 110, 120],
  //     backgroundColor: '#F94144' // Project 1 color
  //   },
  //   {
  //     label: 'Project 2',
  //     data: [15, 85, 35, 45, 55, 15, 5, 45, 95, 105, 15, 25],
  //     backgroundColor: '#90BE6D' // Project 2 color
  //   },
  //   {
  //     label: 'Project 3',
  //     data: [20, 30, 40, 50, 60, 70, 80, 90, 100, 50, 120, 130],
  //     backgroundColor: '#2D9CDB' // Project 3 color
  //   }
  // ];

  @Input() analyticsData: any = {};
  chartColors = getRandomColor(Object.keys(this.analyticsData).length);

  multiBarChart: any;

  ngAfterViewInit() {

    // this.createMultiBarChart();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['analyticsData'] && this.analyticsData) {
      console.log(this.analyticsData);
      this.chartColors = getRandomColor(Object.keys(this.analyticsData).length);
      
      // Check if a chart instance already exists
      if (this.multiBarChart) {
          // If it does, destroy the existing chart
          this.multiBarChart.destroy();
      }
      // Recreate chart
      this.createMultiBarChart();
    }
  }

  barChartOptions: any = {
    responsive: true,
    scales: {
      x: {
        beginAtZero: true,
        barThickness: 30, // Adjust the width of the bars
        maxBarThickness: 40, // Maximum bar width
        minBarLength: 2, // Minimum bar length
        maxBarLength: 10,
        categorySpacing: 10 // Adjust the space between bars in the same category
      },
      y: {
        beginAtZero: true
      }
    },
    plugins: {
      legend: {
        display: true,
        position: 'bottom', // Place legend below the chart
        labels: {
          usePointStyle: true, // Use circular indicators
          boxWidth: 30, // Adjust the size of the indicator circles
          generateLabels: function (chart: any) {
            // Customize the legend labels here
            const labels = Chart.defaults.plugins.legend.labels.generateLabels(chart);
  
            // Adjust the indicator size (radius) for each legend item
            labels.forEach(label => {
              label.pointStyle = 'circle'; // Change point style to circle
              // label.radius = 8; // Adjust the radius to your preferred size
            });
  
            return labels;
          }
        }
      }
    },
    layout: {
      padding: {
        left: 10, // Adjust the left padding
        right: 10, // Adjust the right padding
        top: 0, // Adjust the top padding
        bottom: 20 // Adjust the bottom padding
      }
    },
    barThickness: 5, // Adjust the width of the bars
    maxBarThickness: 10, // Maximum bar width
    minBarLength: 2, // Minimum bar length
    categorySpacing: 15, // Adjust the space between bars in the same category
    barPercentage: 0.8, // Adjust the thickness of the bars (0.8 means 80% of the available space)
    categoryPercentage: 0.9, // Adjust the space between bar charts (0.9 means 90% of the available space)
  };
  
    createMultiBarChart() {
      const ctx = document.getElementById('multiBarChart') as HTMLCanvasElement;
  
      this.multiBarChart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: this.analyticsData ? Object.keys(this.analyticsData[Object.keys(this.analyticsData)[0]]).map(key => key.slice(0, 3)) : [],
          datasets: this.analyticsData ? Object.keys(this.analyticsData).map((axisName, i) => {
            //  console.log(axisName);
            //  console.log(Object.keys(this.analyticsData));
            //  console.log(Object.keys(this.analyticsData[Object.keys(this.analyticsData)[0]]), Object.values(this.analyticsData[`${axisName}`]));
            return  {
              label: axisName,
              data: Object.values(this.analyticsData[`${axisName}`]).map((data: any) => {
                if (!data) return 0;
                if (typeof data === 'string') return parseInt(data)
                return data
              }),
              backgroundColor: this.chartColors[(i + 1) % this.chartColors.length]
            }
          }) : []
        },
        options: this.barChartOptions
      });
    }

}