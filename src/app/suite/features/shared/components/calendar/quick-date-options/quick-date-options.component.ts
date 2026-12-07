import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule, NgFor } from '@angular/common';
import moment, { Moment } from 'moment';
import { DateFormatPipe } from '../../../pipes/date-format.pipe';
import { CalendarPickerQuickOption } from '../models';

@Component({
  selector: 'app-quick-date-options',
  standalone: true,
  imports: [NgFor, DateFormatPipe],
  templateUrl: './quick-date-options.component.html',
  styleUrls: ['./quick-date-options.component.scss'],
})
export class QuickDateOptionsComponent implements OnInit {
  @Output() select = new EventEmitter<Date>();
  public options: CalendarPickerQuickOption[] = [];

  constructor() {}

  ngOnInit(): void {
    this.generateQuickActions();
  }

  generateQuickActions() {
    /** ISO Week to compute general date */
    const weekUnit: 'isoWeeks' = 'isoWeeks';
    /**  Weekend 6 as Saturday and 7 as Sunday */
    const weekend = 6;
    /** Today's date */
    const today = moment();

    this.options.push({
      title: 'Today',
      date: today.toDate(),
      format: 'ddd',
    });
    this.options.push({
      title: 'Later',
      date: today.clone().add(1, 'hour').toDate(),
      format: 'hh:mm A',
    });
    this.options.push({
      title: 'Tomorrow',
      date: today.clone().add(1, 'days').startOf('days').toDate(),
      format: 'ddd',
    });
    this.options.push({
      title: 'This weekend',
      date: today
        .clone()
        .endOf(weekUnit)
        .isoWeekday(weekend)
        .startOf('day')
        .toDate(),
      format: 'ddd',
    });
    this.options.push({
      title: 'Next week',
      date: today
        .clone()
        .endOf(weekUnit)
        .add(1, 'weeks')
        .startOf(weekUnit)
        .startOf('day')
        .toDate(),
      format: 'D MMM',
    });
    this.options.push({
      title: 'Next weekend',
      date: today
        .clone()
        .endOf(weekUnit)
        .add(1, 'weeks')
        .endOf(weekUnit)
        .isoWeekday(weekend)
        .startOf('day')
        .toDate(),
      format: 'D MMM',
    });
    this.options.push({
      title: '2 weeks',
      date: today
        .clone()
        .endOf('days')
        .add(2, 'weeks')
        .startOf(weekUnit)
        .toDate(),
      format: 'D MMM',
    });
    this.options.push({
      title: '4 weeks',
      date: today
        .clone()
        .endOf('days')
        .add(4, 'weeks')
        .startOf(weekUnit)
        .startOf('day')
        .toDate(),
      format: 'D MMM',
    });
  }

  onSelect(option: CalendarPickerQuickOption) {
    this.select.emit(option.date);
  }
}
