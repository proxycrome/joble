import { Component, Input, SimpleChanges } from '@angular/core';
import { WEEKS } from '../../../constants/dates';
import { Chart, ChartData } from 'chart.js/auto';
import { color } from 'd3-color';

@Component({
  selector: 'app-dashboard-line-chart',
  templateUrl: './dashboard-line-chart.component.html',
  styleUrls: ['./dashboard-line-chart.component.scss']
})
export class DashboardLineChartComponent {
  @Input() chartData: any;
  @Input() colorGrade: any;

  labels = WEEKS.map(a => a.short);
  labelValues = [0, 0, 0, 0, 0, 0, 0];

  lineChart!: Chart
  chartDataMain!: ChartData<any>;
  lineColor: any;
  bgColor: any;

  ngOnInit(): void {
    this.createChart()
  }

  ngOnChanges(simpleChanges: SimpleChanges): void {
    if (simpleChanges['chartData'].currentValue) {
      this.labels = []
      Object.keys(simpleChanges['chartData'].currentValue).map(day => {
        let lab = WEEKS.find(w => w.name == day)?.short
        if(lab) this.labels.push(lab)
      })
      
      this.labelValues = Object.values(simpleChanges['chartData'].currentValue)
      console.log(this.labels, this.labelValues);
      this.createChart()
    }
    if (simpleChanges['colorGrade'].currentValue) {
      this.lineColor = this.colorGrade.chart[0]
      this.bgColor = this.colorGrade.chart[1]
      this.createChart()
    }
  }

  createChart() {

    // data: [65, 59, 80, 81, 56, 55, 40],
    // colors: ['#FFF8E5']
    // borderColor: '#E57A00',
    // backgroundColor: '#FFF8E5',

    this.chartDataMain = {
      labels: this.labels,
      datasets: [{
        labels: '',
        data: this.labelValues,
        fill: false,
        height: '200px',
        fontSize: '12px',
        backgroundColor: this.bgColor || '#FFF8E5',
        color: this.bgColor || '#000'
      }]
    };

    const plugin = {
      id: 'customCanvasBackgroundColor',
      beforeDraw: (chart: any, args: any, options: any) => {
        const { ctx } = chart;
        ctx.save();
        ctx.globalCompositeOperation = 'destination-over';
        ctx.fillStyle = options.color || '#99ffff';
        ctx.radius = options.border;
        ctx.fillRect(0, 0, chart.width, chart.height);
        ctx.restore();
      }
    };

    const chartOptions = {
      responsive: true,
      plugins: {
        legend: {
          display: false,
        },
        customCanvasBackgroundColor: {
          color: this.lineColor || '#FFF8E5',
          border: 20
        }
      },
      layout: {
        padding: {
          right: 20,
          top: 20,
          left: 10,
          bottom: 10,
        }
      },
      scales: {
        x: {
          ticks: {
            color: this.bgColor || '#000',
            fontSize: 10,
            font: {
              weight: 'bold'
            }
          },
          border: {
            color: this.lineColor || '#000'
          }
        }, y: {
          beginAtZero: true,
          suggestedMin: 0,
          suggestedMax: 100,
          ticks: {
            color: this.bgColor || '#000',
            fontSize: 10,
            callback: function (value: number, index: any, ticks: any) {
              return value.toFixed(0) + '%';
            },
            font: {
              size: 10,
              weight: 'bold'
            }
          },
          grid: {
            display: false
          },
          border: {
            color: '#ffffff00'
          }
        }
      }
    }

    // color: '#E57A00'
    const canvas = document.getElementById('myChart') as HTMLCanvasElement;
    const ctx: any = canvas.getContext('2d');

    // plugins: [plugin]
    if(this.lineChart) this.lineChart.destroy()

    this.lineChart = new Chart(ctx, {
      type: 'line',
      data: this.chartDataMain,
      options: chartOptions,
      plugins: [plugin]
    });
  }
}
