import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'noBreakingSpace',
})
export class NoBreakingSpacePipe implements PipeTransform {
  transform(value: string): string {
    return `${value}`.replace(/[ ]/g, '&nbsp;');
  }
}
