import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'timeConverter'
})
export class TimeConverterPipe implements PipeTransform {
  transform(value: string): string {
    // Extract the number from the input string
    const match = value.match(/^(\d+)\s*minutes$/i);
    if (!match) {
      return 'Invalid input'; // Handle invalid input format
    }

    const minutes = parseInt(match[1], 10);

    // Calculate hours and remaining minutes
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    let result = '';
    if (hours > 0) {
      result += `${hours} hr${hours > 1 ? 's' : ''}`;
    }
    if (remainingMinutes > 0) {
      result += (hours > 0 ? ' ' : '') + `${remainingMinutes} min${remainingMinutes > 1 ? 's' : ''}`;
    }

    return result || '0 mins';
  }
}
