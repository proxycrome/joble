import { Component, Input } from '@angular/core';
import { Chart} from 'chart.js/auto';
import { getRandomColor } from '../../../helpers/functions.helpers';

@Component({
  selector: 'app-dashboard-bar-chart',
  templateUrl: './dashboard-bar-chart.component.html',
  styleUrls: ['./dashboard-bar-chart.component.scss']
})
export class DashboardBarChartComponent {
  @Input() chartLabel!: any
  @Input() chartInputData!: any

  colorArray: string[] = []
  ngOnInit(): void {
    this.createBar()
    this.colorArray = getRandomColor(this.chartLabel.length)
  }

  createBar() {
    // const labels = ['Mubeen', 'Kayode', 'Nurudeen', 'Stephen', 'Chidozie', 'Tomiwa', 'Adekunle'];

    const chartData = {
      labels: this.chartLabel.map((member: any) => member.FirstName),
      datasets: [{
        label: '',
        data: this.chartInputData,
        backgroundColor: ['#C4F4FF'],
        borderWidth: 0,
        barThickness: 10,
        borderRadius: 10,
      }]
    };

    const bulbBarPlugin = {
      id: 'bulbBar',
      afterDraw(chart: any) {
        const ctx = chart.ctx;
        const datasets = chart.data.datasets;
  
        datasets.forEach((dataset: any, i: any) => {
          const meta = chart.getDatasetMeta(i);
          meta.data.forEach((bar: any, index: any) => {
            const model = bar;
            const x = model.x;
            const y = model.y;
            const width = model.width;
            const height = model.base - y;
  
            // Draw the bar
            ctx.fillStyle = '#07C0EA';
            ctx.lineCap = 'round'
            ctx.shadowColor = '#4A3AFF21'
            ctx.shadowBlur = '10'
            ctx.strokeStyle = 'white'
            ctx.lineWidth = 3
            ctx.fillRect(x - width / 2, y, width, 10);
  
            // Draw the bulb head (a half-circle at the top of the bar)
            ctx.beginPath();
            ctx.arc(x, y, width, 0, 2 * Math.PI);
            // ctx.arc(100, 75, 50, 0, Math.PI * 2);
            ctx.fill();
          });
        });
      }
    };

    const chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      elements: {
        bar: {
          borderWidth: 2,
          borderRadius: 15,

        }
      },
      plugins: {
        legend: {
          display: false,
          labels: {
            font: {
              size: 12,
              colors: '#E57A00'
            }
          }
        },
      },
      scales: {
        x: {
          ticks: {
            display: false,
            font: {
              size: 12,
              color: '#E57A00'
            }
          }, grid:{
            display: false
          }
        }, y: {
          beginAtZero: true,
          ticks: {
            font: {
              size: 12,
              color: '#E57A00'
            }
          },
          border: {
            dash: [4,8],
          },
          grid: {
            display: true,
            type: 'dashed'
          }
        }
      }
    }

    const canvas = document.getElementById('myChart2') as HTMLCanvasElement;
    const ctx: any = canvas.getContext('2d');

    new Chart(ctx, {
      type: 'bar',
      data: chartData,
      options: chartOptions,
      plugins: [bulbBarPlugin]
    });
  }
}
