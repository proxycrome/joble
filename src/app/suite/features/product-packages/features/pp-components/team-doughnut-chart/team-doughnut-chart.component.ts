import { Component } from '@angular/core';
import { NgxChartsModule } from '@swimlane/ngx-charts';

@Component({
  selector: 'team-doughnut-chart',
  templateUrl: './team-doughnut-chart.component.html',
  styleUrls: ['./team-doughnut-chart.component.scss']
})
export class TeamDoughnutChartComponent {
  // chartType = 'Vertical Bar Chart';
  // data goes here
  public single: any[] = [
    {
      "name": "Germany",
      "value": 8940000
    },
    {
      "name": "USA",
      "value": 5000000
    },
    {
      "name": "France",
      "value": 7200000
    },
      {
      "name": "UK",
      "value": 6200000
    }
  ];;
  // public multi = [];

  // _verticalBarChart = null;
  // _horizontalBarChart = null;
  // _groupedVerticalBarChart = null;
  // _groupedHorizontalBarChart = null;
  // _stackedVerticalBarChart = null;
  // _pieChart = null;
  // _advancedPieChart = null;
  // _lineChart = null;
  // _areaChart = null;

  // options for the chart
  // showXAxis = true;
  // showYAxis = true;
  gradient = false;
  showLegend = false;
  legendTitle = 'Incident Types';
  legendPosition: any = 'below';
  // showXAxisLabel = true;
  // xAxisLabel = 'Town';
  // showYAxisLabel = true;
  // yAxisLabel = 'Count';
  // timeline = true;

  colorScheme = {
    domain: ['#5AA454', '#A10A28', '#C7B42C', '#AAAAAA', '427fed', 'f8e272', 'cc0000', '885418', '666666', '762ca7', 'f84e8b', '2e62a8', '4b8598']
  };

  // line, area
  autoScale = true;

  //pie
  showLabels = true;
  explodeSlices = false;
  doughnut = true;

  view: any[] = [700, 400];;

  constructor() { 
    // this.view = [innerWidth / 1.4, 400]; 
  }

  onResize(event: any) {
    this.view = [event.target.innerWidth / 1.4, 400];
  }

  onSelect(event:any) {
     console.log(event);
    // if (typeof event == 'string') this.toast.popToast('success', event, 'This is a quick preview!');
    // if (typeof event == 'object') this.toast.popToast('success', `Name: ${event.name}, Value: ${event.value}, ${this.xAxisLabel}: ${event.series}`, 'This is a quick preview!');
  }


  // view: any[] = [700, 400];

  // // options
  // gradient: boolean = true;
  // showLegend: boolean = true;
  // showLabels: boolean = true;
  // isDoughnut: boolean = false;

  // colorScheme = {
  //   domain: ['#5AA454', '#A10A28', '#C7B42C', '#AAAAAA']
  // };

  // constructor() {
  //   // Object.assign(this, { single: this.single });
  // }

  // onSelect(data: any): void {
  //    console.log('Item clicked', JSON.parse(JSON.stringify(data)));
  // }

  // onActivate(data: any): void {
  //    console.log('Activate', JSON.parse(JSON.stringify(data)));
  // }

  // onDeactivate(data: any): void {
  //    console.log('Deactivate', JSON.parse(JSON.stringify(data)));
  // }
}


// d3-array d3-brush d3-color d3-force d3-format d3-hierarchy d3-interpolate d3-scale d3-selection d3-shape d3-time-format