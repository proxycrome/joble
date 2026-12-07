import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'discardDecimal'
})
export class DiscardDecimalPipe implements PipeTransform {

  transform(value: number): unknown {
    if (value.toString().includes('.')) {
      let wholeNumber = value.toString().split('.')['1'].split(':')['0'];
      return Number(wholeNumber)
    } else if (value.toString().includes(':')) {
      let wholeNumber = value.toString().split(':')['0'];
      return Number(wholeNumber)
    }
    return value;
  }

}
