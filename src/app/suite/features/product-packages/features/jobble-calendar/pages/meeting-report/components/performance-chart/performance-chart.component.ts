import {
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { WEEKS } from 'src/app/suite/features/shared/constants/dates';
import Chart, { ChartData, ChartDataset, ChartOptions } from 'chart.js/auto';

@Component({
  selector: 'app-performance-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './performance-chart.component.html',
  styleUrls: ['./performance-chart.component.scss'],
})
export class PerformanceChartComponent implements OnInit, OnChanges {
  @ViewChild('performanceChart', { static: true })
  performanceChart!: ElementRef<HTMLCanvasElement>;

  @Input() public labels = WEEKS.map((a) => a.short);
  @Input() public datasets: ChartDataset[] = [];
  // public labelValues = [0, 0, 0, 0, 0, 0, 0];
  public chartData = {
    labels: this.labels,
    showLines: false,
    datasets: [
      // {
      //   label: 'Dataset 1',
      //   data: [65, 59, 80, 81, 56, 55, 40],
      //   borderColor: '#8950FC',
      //   backgroundColor: 'rgba(75, 192, 192, 0.2)',
      //   fill: false,
      // },
      // {
      //   label: 'Dataset 2',
      //   data: [28, 48, 40, 19, 86, 27, 90],
      //   borderColor: '#3CD856',
      //   backgroundColor: 'rgba(153, 102, 255, 0.2)',
      //   fill: false,
      // },
      // {
      //   label: 'Dataset 3',
      //   data: [18, 48, 77, 9, 100, 27, 40],
      //   borderColor: '#07C0EA',
      //   backgroundColor: 'rgba(255, 159, 64, 0.2)',
      //   fill: false,
      // },
    ],
  };
  chart?: Chart;

  ngOnInit(): void {
    this.createChart();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.chart) {
      this.chart.data = { datasets: this.datasets, labels: this.labels };
      this.chart.update();
    }
  }

  createChart() {
    // data: [65, 59, 80, 81, 56, 55, 40],
    // colors: ['#FFF8E5']
    // borderColor: '#E57A00',
    // backgroundColor: '#FFF8E5',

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
      },
    };

    const chartOptions: ChartOptions<'line'> = {
      responsive: true,
      plugins: {
        legend: {
          display: false,
        },
        // customCanvasBackgroundColor: {
        //   color: '#FFF8E5',
        //   border: 20,
        // },
      },
      layout: {
        padding: {
          right: 20,
          top: 20,
          left: 10,
          bottom: 10,
        },
      },
      scales: {
        x: {
          ticks: {
            color: '#000',
            // fontSize: 12,
          },
          grid: {
            display: false,
          },
        },
        y: {
          ticks: {
            font: {
              size: 12,
            },
            callback: (tickValue, index, ticks) => {
              return this.datasets[index]?.label;
            },
            count: 4,
          },
          grid: {},
        },
      },
    };

    // color: '#E57A00'
    const canvas = this.performanceChart.nativeElement;
    const ctx: any = canvas.getContext('2d');

    // plugins: [plugin]
    this.chart = new Chart(ctx, {
      type: 'line',
      data: this.chartData,
      options: chartOptions,
    });
  }
}
