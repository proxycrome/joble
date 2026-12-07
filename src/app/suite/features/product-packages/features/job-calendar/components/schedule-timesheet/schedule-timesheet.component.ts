import { NgFor } from '@angular/common';
import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
  OnInit,
  OnChanges,
} from '@angular/core';
import moment from 'moment';
import {
  DAYS_OF_WEEK,
  WEEK_DAYS,
  WeekDay,
} from 'src/app/suite/features/shared/constants/dates';
import { SharedPipeModule } from '../../../../../shared/pipes/shared-pipe.module';
import { MatMenuModule } from '@angular/material/menu';
import { SharedAvatarModule } from 'src/app/suite/features/shared/shared-avatar.module';
import { MatIconModule } from '@angular/material/icon';
import { ScheduleModel } from 'src/app/suite/features/shared/models/others/schedule.model';
interface MeetingTeamMember {
  id: string;
  email: string;
  name: string;
  selected: boolean;
  photoURL: string;
  avatarText: string;
}

@Component({
  selector: 'app-schedule-timesheet',
  templateUrl: './schedule-timesheet.component.html',
  styleUrls: ['./schedule-timesheet.component.scss'],
  imports: [
    NgFor,
    SharedPipeModule,
    MatMenuModule,
    SharedAvatarModule,
    MatIconModule,
  ],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScheduleTimesheetComponent implements OnInit, OnChanges {
  @Input() public scheduleOwner?: MeetingTeamMember;
  @Input() public schedules: ScheduleModel[] = [];
  @Input() public scheduleType?: 'Work' | 'Emergency' | string;
  @Input() public members: MeetingTeamMember[] = [];
  @Output() public scheduleOwnerChanged = new EventEmitter<MeetingTeamMember>();
  public timesheet: {
    weekDay: WeekDay;
    slots: { date: Date; available: boolean }[];
  }[] = [];
  public DAY_OF_WEEK = DAYS_OF_WEEK;

  ngOnInit() {
    this.generateTimesheet();
  }

  ngOnChanges() {
    this.checkAvailabilty();
  }

  generateTimesheet() {
    for (let i = 0; i < 7; i++) {
      const slots: { date: Date; available: boolean }[] = [];
      let startDay = moment().startOf('week').add(i, 'days');
      let endDay = moment(startDay).endOf('day');
      while (startDay.isBefore(endDay)) {
        slots.push({ date: startDay.toDate(), available: false });
        startDay = moment(startDay).add(30, 'minutes'); // Increment by 30 minutes
      }
      this.timesheet.push({ weekDay: i as WeekDay, slots });
    }
  }

  selectScheduleOwner(member: MeetingTeamMember) {
    this.scheduleOwner = member;
    this.scheduleOwnerChanged.emit(member);
  }

  trackByIndex(index: number) {
    return index;
  }

  checkAvailabilty() {
    const schedules = this.schedules.filter(
      (schedule) =>
        schedule.ScheduleName === this.scheduleType && schedule.Available
    );

    if (schedules.length > 0) {
      this.timesheet.forEach((day) => {
        day.slots.forEach((slot) => {
          const slotDate = moment(slot.date);
          const isAvailable = schedules.some((schedule) => {
            const scheduleStart = moment(schedule.StartTime);
            const scheduleEnd = moment(schedule.EndTime);

            const weekday = WEEK_DAYS[schedule.Day]; //scheduleStart.weekday();
            const _scheduleStart = slotDate
              .clone()
              .startOf('week')
              .startOf('day')
              .weekday(weekday)
              .add(scheduleStart.hours(), 'hours')
              .add(scheduleStart.minutes(), 'minutes');
            const _scheduleEnd = slotDate
              .clone()
              .startOf('week')
              .startOf('day')
              .weekday(weekday)
              .add(scheduleEnd.hours(), 'hours')
              .add(scheduleEnd.minutes(), 'minutes');
            return (
              slotDate.isSameOrAfter(_scheduleStart) &&
              slotDate.isSameOrBefore(_scheduleEnd)
            );
          });
          slot.available = isAvailable;
        });
      });
    } else {
      this.timesheet.forEach((day) => {
        day.slots.forEach((slot) => {
          slot.available = false; // No schedules, mark all as unavailable
        });
      });
    }
  }
}
