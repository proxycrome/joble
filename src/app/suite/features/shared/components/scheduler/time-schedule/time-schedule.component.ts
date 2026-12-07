import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { DAYS_OF_WEEK, ISchedule, WeekDay } from '../../../constants/dates';
import moment from 'moment';

@Component({
  selector: 'app-time-schedule',
  templateUrl: './time-schedule.component.html',
  styleUrls: ['./time-schedule.component.scss'],
})
export class TimeScheduleComponent implements OnChanges {
  @Input() weekDay: WeekDay = 0;
  @Input() start?: Date;
  @Input() end?: Date;
  @Input() id?: string;
  @Input() enabled = false;
  @Output() timeChanged = new EventEmitter<ISchedule>();

  ngOnChanges(changes: SimpleChanges): void {
    this.start = this.start || moment().startOf('day').add(9, 'hours').toDate();
    this.end = this.end || moment().startOf('day').add(17, 'hours').toDate();
  }

  get dayOfWeek() {
    return DAYS_OF_WEEK[this.weekDay];
  }

  changeTime() {
    let schedule: ISchedule = { weekDay: this.weekDay, available: false };
    if (this.enabled) {
      schedule = {
        ...schedule,
        start: this.start,
        end: this.end,
        available: true,
        id: this.id,
      };
    }
    this.timeChanged.emit(schedule);
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    this.changeTime();
  }

  setStartTime(date: Date) {
    this.start = date;
    this.changeTime();
  }

  setEndTime(date: Date) {
    this.end = date;
    this.changeTime();
  }
}
