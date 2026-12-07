import { Component, OnInit } from '@angular/core';
import { Chart } from 'chart.js';
// import Chart from 'chart.js/auto';
// //or
// // import Chart from 'chart.js'

@Component({
  selector: 'app-bar-chart',
  templateUrl: './bar-chart.component.html',
  styleUrls: ['./bar-chart.component.scss']
})
export class BarChartComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
    this.createChart();
  }
  public chart: any;

  createChart() {
  
    this.chart = new Chart("bar-chart", {
      type: 'bar', 
      data: { 
	       datasets: [
          {
            data: [20, 10, 5, 6, 5],
            backgroundColor: 'blue',
             borderRadius: 5,
          },
        ]
      },
      options: {
        indexAxis: 'y',
        maintainAspectRatio: false,
        responsive: true,
        scales: {
          x: {
              type: 'category',
              labels: ['Status', 'Active', 'In-Progress', 'Completed', 'Overdue'],
          },

          y: {
            type: 'category',
            labels: [
              'Send Emails', 'Create Lead', 'Transfer Lead', 'Convert Lead', 'Plan meeting'
            ],
            grid: {
              display: false
            }
          },
        },
        plugins: {
          legend: {
            display: false
          },
          title: {
            display: true,
            text: 'To-dos',
            align: 'start',
          }
        }
      },
      
    });
  }

}