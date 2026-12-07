import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'reduceText'
})
export class TextWidthPipe implements PipeTransform {
  transform(value: string, args?: any): unknown {
    if (value) {
      if(value.length > parseInt(args)) {
        let string = value.substring(0, args)
        return string + '...'
      }else{
        return value
      }
    } 
    return value
  }
}


@Pipe({
    name: 'initials'
})
export class InitialsPipe implements PipeTransform {
    transform(value: string, ...args: unknown[]): string {
        if (value) {
            let initial: string = ''

            let splitNames = value.split(' ')
            if (splitNames.length == 1) {
                initial = splitNames[0].slice(0, 1)
            } else {
                initial = splitNames[0].slice(0, 1) + splitNames[1].slice(0, 1)
            }
            return initial
        } else {
            return ''
        }
    }
}