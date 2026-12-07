import {
  Chat,
  FileDto,
} from '../../../product-packages/features/chat/model/interfaces';

export interface ScheduledMessageModel {
  id?: string;
  text: string;
  isRecurring: boolean;
  days: string[];
  time: string;
  chatId: string;
  chat?: Chat;
  dueDate: string;
  userId: string;
  jobProUserId: string;
  files: FileDto[];
  createdAt?: string;
  updatedAt?: string;
}

export enum MessageScheduleRecurringTypes {
  EveryDay = 'Every day',
  ParticularWeekDays = 'On particular weekdays',
}

export enum WeekDays {
  Sunday = 'Sunday',
  Monday = 'Monday',
  Tuesday = 'Tuesday',
  Wednesday = 'Wednesday',
  Thursday = 'Thursday',
  Friday = 'Friday',
  Saturday = 'Saturday',
}

export enum ScheduledMessageViews {
  Main,
  Info,
}
