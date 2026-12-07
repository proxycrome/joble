import { Pipe, PipeTransform } from '@angular/core';
import moment from 'moment';
import { GroupByDateResult } from '../models/pipes/group-by';

@Pipe({
  name: 'groupByDate',
  standalone: true,
})
export class GroupByDatePipe implements PipeTransform {
  transform(
    collection: Array<any>,
    property: string = 'date'
  ): GroupByDateResult[] {
    if (!Array.isArray(collection)) {
      return [];
    }
    const groups: { [x: string]: { date: string; items: any[] } } = {};
    for (const item of collection) {
      const date = moment(item[property] ?? new Date()).format('YYYY-MM-DD');
      if (!groups[date]) {
        groups[date] = { date, items: [] };
      }
      groups[date].items.unshift(item);
    }
    return Object.values(groups).sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }
}
