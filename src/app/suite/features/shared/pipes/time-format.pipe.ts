import { Pipe, PipeTransform } from '@angular/core';
import moment from 'moment';

const TimeFormat =
  /\b(H{1,2}|h{1,2}|m{1,2}|s{1,2})(\s*:\s*(H{1,2}|h{1,2}|m{1,2}|s{1,2})){0,2}\b/;

@Pipe({
  name: 'timeFormat',
})
export class TimeFormatPipe implements PipeTransform {
  transform(time: string | Date, format: string = 'hh:mm:ss'): string {
    let normalizedTime = time;
    const normalizedFormat =
      [...(format.match(TimeFormat) || [])][0] || 'hh:mm:ss';

    if (typeof time === 'string') {
      let _time = time.split('T')[1] || time;
      const [hours, minutes, seconds] = _time.split(':').map((d) => Number(d));
      normalizedTime = moment()
        .set('hours', hours || 0)
        .set('minutes', minutes || 0)
        .set('seconds', seconds || 0)
        .toDate();
    }
    return moment(normalizedTime).format(normalizedFormat);
  }
}
