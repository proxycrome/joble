import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TimeFromNowPipe } from '../../../../pipes/time-from-now.pipe';

@Component({
  selector: 'app-date-divider',
  standalone: true,
  imports: [TimeFromNowPipe],
  templateUrl: './date-divider.component.html',
  styleUrls: ['./date-divider.component.scss'],
})
export class DateDividerComponent {
  @Input({ required: true }) date!: string | Date;
}
