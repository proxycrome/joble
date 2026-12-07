import moment from 'moment';

export const normalizeTime = (date: Date, timeBuffer = 15) => {
  const minutes = date.getMinutes();
  let normalizeMinutes = minutes + (timeBuffer - (minutes % timeBuffer));
  let hours = 0;

  if (normalizeMinutes >= 60) {
    hours = Math.floor(normalizeMinutes / 60);
    normalizeMinutes = normalizeMinutes - hours * 60;
  }

  const newDate = moment(date);
  newDate.set('minutes', normalizeMinutes);
  newDate.set('hours', date.getHours());
  newDate.set('seconds', 0);
  newDate.add(hours, 'hours');

  return newDate.toDate();
};

export const normalizeDuration = (duration: string, separator = ' ') => {
  const [hourStr, minuteStr] = duration.split(separator);
  const hours = Number(hourStr.replaceAll('h', ''));
  const minutes = Number(minuteStr.replaceAll('m', ''));

  return { hours, minutes };
};
