import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'timestringToTime'
})
export class TimestringToTimePipe implements PipeTransform {

  transform(value: string, ...args: unknown[]): string {
    if(value){
      let time: string[] = []
      console.log(value);
      
      let d = parseInt(value.split('.')[0])
      let [h, m, s] = value.split(':').map(Number)

      console.log(h,m,s);
      
      
      if(d) time.push(d > 1 ? d + ' days' : d + ' day')
      if(h) time.push(h > 1 ? h + ' hrs': h + ' hr')
      if(m) time.push(m > 1 ? m + ' mins': m + ' min')
      if(s) time.push(s > 1 ? s + ' secs': s + ' sec')
      return time.length ?  time.join(' ') : '0 sec'
    }else return value;
  }

}
