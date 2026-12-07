import { Pipe, PipeTransform } from '@angular/core';
import * as moment from 'moment';

@Pipe({
  name: 'timeFromNow',
  standalone: true,
})
export class TimeFromNowPipe implements PipeTransform {
  transform(
    date: string | Date | number,
    isAgo = false,
    useLocal = false
  ): string {
    date =
      typeof date === 'string' || typeof date === 'number'
        ? new Date(date)
        : date;
    let now = new Date();
    let hours: number = moment(now).diff(date, 'hours');
    let days: number = moment(now).diff(date, 'days');
    let months: number = moment(now).diff(date, 'months');
    let formatted: string;
    let mToday = moment(date);
    let day = `${mToday.format('Do')}`;
    let month = `${mToday.format('MMM')}`;
    let year = `${mToday.format('YYYY')}`;
    const isToday = moment().isSame(date, 'day');

    if (days < 0) return 'Future';
    if (isToday) {
      const normalized = useLocal
        ? moment(date + '+00:00').local()
        : moment(date);
      formatted = isAgo ? normalized.fromNow() : 'Today';
      console.log('Formatted: ', formatted);
    } else if (hours < 48) {
      formatted = 'Yesterday';
    } else if (months < 3) {
      formatted = `${month} ${day}`;
    } else {
      formatted = `${month} ${day}, ${year}`;
    }
    return formatted;
  }
}
