import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'preserveDecimal'
})
export class PreserveDecimalPipe implements PipeTransform {

  transform(value: number): number {
    if (value.toString().includes('.')) {
      let decimal = value.toString().split('.')['1'].split(':')['1'];
      return Number('0.' + decimal)
    } 
    else if (value.toString().includes(':')) {
      let decimal = value.toString().split(':')['1'];
      return Number('0.' + decimal)
    }
    return 0;
  }
}
