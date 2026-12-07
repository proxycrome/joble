import { Pipe, PipeTransform } from '@angular/core';
import * as moment from 'moment';

@Pipe({
  name: 'duration',
})
export class DurationPipe implements PipeTransform {
  transform(value?: number | null, ...args: unknown[]): string {
    if (!value) return '';
    // return moment.duration(value).humanize(false, {m:60, h: 24});

    let month = {'month': Math.floor(moment.duration(value).asMonths())} 
    let week = {'week': Math.floor(moment.duration(value - (month.month * 2592000000)).asWeeks())} 
    let day = {'day': Math.floor(moment.duration(value - (month.month * 2592000000) - (week.week * 604800000)).asDays())} 
    let hour = {'hour': Math.floor(moment.duration(value - (month.month * 2592000000) - (week.week * 604800000) - (day.day * 86400000) ).asHours())}
    let min = {'minute': moment.duration(value - (month.month * 2592000000) - (week.week * 604800000) - (day.day * 86400000) - hour.hour * 3600000).asMinutes()}  

    let arr = [day, hour, min]
    
    let date: any = []

    for (let i = 0; i < arr.length; i++) {
      Object.entries(arr[i]).map((v: any) =>{
        if(v[1] >= 1){
          date.push(v[1] > 1 ? Math.floor(v[1]) + ' ' + v[0] + 's': Math.floor(v[1]) + ' ' + v[0])
        }        
      })
    }
    return date.join(', ');
  }
}
