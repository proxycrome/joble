import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'initials'
})
export class InitialsPipe implements PipeTransform {
  transform(username: string): string {
    const nameSplit = username.split(" ");
    const first = nameSplit[0].substring(0, 1).toUpperCase();
    const last = nameSplit[1].substring(0, 1).toUpperCase();
    return `${first}${last}`;
  }
}
