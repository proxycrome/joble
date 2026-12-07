import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'timeEstimate',
  standalone: true,
})
export class TimeEstimatePipe implements PipeTransform {

  transform(value: string, ...args: unknown[]): string {
    if(value){
      let dur = value.split(' ')
      let finalVal: string[] = []

      dur.map((d,i) => {
        let num = parseFloat(d)
        let addS = num > 1
        d = d.replace('s', addS ? 'seconds' : 'second')
        d = d.replace('m', addS ? 'minutes' : 'minute')
        d = d.replace('h', addS ? 'hours' : 'hour')
        d = d.replace('d', addS ? 'days' : 'day')
        d = d.replace('w', addS ? 'weeks' : 'week')
        finalVal.push(d)
      })

      return finalVal.join(' ')
    }else return ''
  }

}
  