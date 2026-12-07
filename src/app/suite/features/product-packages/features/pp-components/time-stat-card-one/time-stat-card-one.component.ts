import { Component, Input } from '@angular/core';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'time-stat-card-one',
  templateUrl: './time-stat-card-one.component.html',
  styleUrls: ['./time-stat-card-one.component.scss']
})
export class TimeStatCardOneComponent {
  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  @Input() cardTitle = '';
  @Input() cardType = 'time-card'; // time-card | amount-card | count-card
  @Input() cardIcon = 'clock-copy.png'; 
  @Input() cardColor = 'blue'; // purple | blue | amber | teal 
  @Input() cardTimeHrs = 0;
  @Input() cardTimeMins: number = 0;
  @Input() cardAmount = 0;
  @Input() cardTodoCount = 0;


  convert(val: number) {    
    if (val) return val * 100 * 60 * 60;
    return 0
  }
}
