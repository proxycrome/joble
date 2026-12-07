import * as moment from 'moment';
import { RAW_TIME_ZONES } from '../constants/raw-timezones.constant';
import { TIME_ZONES } from '../constants/timezones.constant';

export default class DateTimeHelper {
  static timeFromNow(date: string | Date) {
    let now = new Date();
    let hours: number = moment(now).diff(date, 'hours');
    let months: number = moment(now).diff(date, 'months');
    let formatted: string;
    let mToday = moment(date);
    let day = `${mToday.format('Do')}`;
    let month = `${mToday.format('MMM')}`;
    let year = `${mToday.format('YYYY')}`;

    if (hours < 24) {
      formatted = 'Today';
    } else if (hours < 48) {
      formatted = 'Yesterday';
    } else if (months < 3) {
      formatted = `${month} ${day}`;
    } else {
      formatted = `${month} ${day}, ${year}`;
    }
    return formatted;
  }
}

export function TimetoSeconds(seconds: number) {
  // var sec_num = parseInt(this, 10); // don't forget the second param
  let days: any = Math.floor(seconds / 86400);
  let hours: any = Math.floor((seconds - days * 86400) / 3600);
  let minutes: any = Math.floor((seconds - days * 86400 - hours * 3600) / 60);
  let secs: any = seconds - days * 86400 - hours * 3600 - minutes * 60;

  if (days < 10) {
    days = +days;
  }
  if (hours < 10) {
    hours = '0' + hours;
  }
  if (minutes < 10) {
    minutes = '0' + minutes;
  }
  if (secs < 10) {
    secs = '0' + secs;
  }
  return days + '.' + hours + ':' + minutes + ':' + secs;
}

export function getBrowserTimezone():
  | { id: string; name: string; value: string }
  | undefined {
  const timezone = (
    Intl.DateTimeFormat().resolvedOptions().timeZone ?? ''
  ).toLowerCase();

  const rawTimeZone = RAW_TIME_ZONES.find(
    (d) => d.name.toLowerCase() === timezone
  );

  let zone: any;
  if (rawTimeZone) {
    zone = TIME_ZONES.find(
      (el: any) =>
        el.id.toLowerCase() === rawTimeZone.abbreviation.toLowerCase()
    );
  }

  return zone;
}
