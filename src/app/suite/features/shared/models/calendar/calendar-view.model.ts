import { CalendarEvent, CalendarView, DateAdapter } from 'angular-calendar';
import {
  addPeriod,
  CalendarSchedulerEvent,
  CalendarSchedulerEventStatus,
  DAYS_IN_WEEK,
  endOfPeriod,
  SchedulerDateFormatter,
  SchedulerEventTimesChangedEvent,
  SchedulerViewDay,
  SchedulerViewHour,
  SchedulerViewHourSegment,
  startOfPeriod,
  subPeriod,
} from 'angular-calendar-scheduler';

type JpCalendarEventType = CalendarEvent & CalendarSchedulerEvent;
export interface JpCalendarEvent<T = unknown> extends JpCalendarEventType {
  meta?: T;
}

type JpHourSegments = 1 | 2 | 4 | 6;

interface IJpCalendarEventEmitter {
  event: JpCalendarEvent;
  sourceEvent: PointerEvent;
}

const JpCustomCalendarView = 'custom';

export {
  addPeriod as jpAddPeriod,
  CalendarView as JpCalendarView,
  endOfPeriod as jpEndOfPeriod,
  SchedulerDateFormatter as JpSchedulerDateFormatter,
  SchedulerEventTimesChangedEvent as JpSchedulerEventTimesChangedEvent,
  SchedulerViewDay as JpSchedulerViewDay,
  SchedulerViewHour as JpSchedulerViewHour,
  SchedulerViewHourSegment as JpSchedulerViewHourSegment,
  startOfPeriod as jpStartOfPeriod,
  subPeriod as jpSubPeriod,
  CalendarSchedulerEventStatus as JpCalendarSchedulerEventStatus,
  DAYS_IN_WEEK as JP_DAYS_IN_WEEK,
  DateAdapter as JpDateAdapter,
  JpHourSegments,
  IJpCalendarEventEmitter,
  JpCustomCalendarView,
};
