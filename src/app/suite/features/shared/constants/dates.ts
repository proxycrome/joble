export const MONTHS = [
  { name: 'January', code: 1, days: 31 },
  { name: 'February', code: 2, days: 28 },
  { name: 'March', code: 3, days: 31 },
  { name: 'April', code: 4, days: 30 },
  { name: 'May', code: 5, days: 31 },
  { name: 'June', code: 6, days: 30 },
  { name: 'July', code: 7, days: 31 },
  { name: 'August', code: 8, days: 31 },
  { name: 'September', code: 9, days: 30 },
  { name: 'October', code: 10, days: 31 },
  { name: 'November', code: 11, days: 30 },
  { name: 'December', code: 12, days: 31 },
];

export const WEEKS = [
  { name: 'Monday', short: 'Mon', code: 1 },
  { name: 'Tuesday', short: 'Tue', code: 2 },
  { name: 'Wednesday', short: 'Wed', code: 3 },
  { name: 'Thursday', short: 'Thu', code: 4 },
  { name: 'Friday', short: 'Fri', code: 5 },
  { name: 'Saturday', short: 'Sat', code: 6 },
  { name: 'Sunday', short: 'Sun', code: 7 },
];

export const DAYS_OF_WEEK = {
  0: 'Sunday',
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
  6: 'Saturday',
} as const;

export const WEEK_DAYS: Record<string, number> = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
} as const;

export type WeekDay = keyof typeof DAYS_OF_WEEK;

export interface ISchedule {
  weekDay: WeekDay;
  start?: Date;
  end?: Date;
  available: boolean;
  id?: string;
}
