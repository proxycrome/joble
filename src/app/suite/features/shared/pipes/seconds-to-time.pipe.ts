import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'sectotime'
})
export class SecondsToTimePipe implements PipeTransform {
  transform(value: any, ...args: any[]) {
      if (value) {
          let sec_num = parseInt(value); // don't forget the second param
          let hours = Math.floor(sec_num / 3600);
          let minutes = Math.floor((sec_num - (hours * 3600)) / 60);
          let seconds = sec_num - (hours * 3600) - (minutes * 60);
          let h, m, s;

          if (hours < 10) { h = "0" + hours; } else h = hours;
          if (minutes < 10) { m = "0" + minutes; } else m = minutes;
          if (seconds < 10) { s = "0" + seconds; } else s = seconds;
          return h + ':' + m + ':' + s;
      } else return '00:00:00'
  }
}
