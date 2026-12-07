import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'firstLetterCapitalize',
  standalone: true,
})
export class FirstLetterCapitalizePipe implements PipeTransform {
  transform(value: string): string {
    const letter = (value.at(0) ?? '').toUpperCase();
    return `${letter}${value.substring(1)}`;
  }
}
