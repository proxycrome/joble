import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'doubledigit'
})
export class DoubleDigit implements PipeTransform {

    transform(value: any, args?: any): any {
        if (value) {
            if (value < 10) {
                return '0' + value
            }
        } else {
            return '0' + value
        }
        return value
    }
}

@Pipe({
    name: 'timeFilter'
})
export class TimeFilter implements PipeTransform {
    transform(value: any, args?: any): any {
        if (value == 0) return '12 : 00 AM'
        else if (value > 12) {
            return value - 12 + ' : 00 PM'
        } else return value + ' : 00 AM'
    }
}
