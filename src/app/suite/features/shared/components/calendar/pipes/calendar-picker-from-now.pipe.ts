import { Pipe, PipeTransform } from '@angular/core';
import moment from 'moment';

@Pipe({
  name: 'calendarPickerFromNow',
  standalone: true,
})
export class CalendarPickerFromNowPipe implements PipeTransform {
  transform(value?: Date | string | null): string {
    if (!value) return '';
    return moment(value).calendar({
      lastDay: '[Yesterday] [at]',
      sameDay: '[Today] [at]',
      nextDay: '[Tomorrow] [at]',
      lastWeek: '[Last] dddd [at]',
      nextWeek: '[Next] dddd [at]',
      sameElse: 'L [at]',
      // lastDay: '[Yesterday] [at] hh:mm A',
      // sameDay: '[Today] [at] hh:mm A',
      // nextDay: '[Tomorrow] [at] hh:mm A',
      // lastWeek: '[Last] dddd [at] hh:mm A',
      // nextWeek: '[Next] dddd [at] hh:mm A',
      // sameElse: 'L [at] hh:mm A',
    });
  }
}
