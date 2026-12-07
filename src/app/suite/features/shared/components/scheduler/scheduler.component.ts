import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SchedulerModule } from './scheduler.module';
import { DAYS_OF_WEEK, ISchedule, WeekDay } from '../../constants/dates';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormElementsModule } from '../form-elements/form-elements.module';
import { TIME_ZONES } from '../../constants/timezones.constant';
import { getBrowserTimezone } from '../../helpers/date-time.helper';
import { PersonalScheduleDTO } from '../../models/meeting';
import moment from 'moment';
import { ISO_DATETIME_FORMAT } from '../../constants/calendar';
import { Store } from '@ngrx/store';
import { selectCurrentUser } from '@store/auth.store';
import { UserModel } from '../../models/user/user.model';

@Component({
  selector: 'app-scheduler',
  standalone: true,
  imports: [CommonModule, SchedulerModule, FormElementsModule],
  templateUrl: './scheduler.component.html',
  styleUrls: ['./scheduler.component.scss'],
})
export class SchedulerComponent implements OnInit {
  public schedules: ISchedule[] = [
    { weekDay: 0, available: false },
    { weekDay: 1, available: false },
    { weekDay: 2, available: false },
    { weekDay: 3, available: false },
    { weekDay: 4, available: false },
    { weekDay: 5, available: false },
    { weekDay: 6, available: false },
  ];
  timezones: { id: string; value: string }[] = [];
  selectedTimezone!: string;
  currentUser?: UserModel | null;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { schedules: PersonalScheduleDTO[] },
    private dialogRef: MatDialogRef<SchedulerComponent>,
    private store: Store,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const browserTimezone = getBrowserTimezone();
    this.timezones = TIME_ZONES.map((d) => ({
      id: `${d.name} GMT(${d.value})`,
      value: `${d.name} GMT(${d.value})`,
    }));
    this.selectedTimezone = this.timezones[0].id;
    if (browserTimezone) {
      const timezone = this.timezones.find(
        (d) => d.id === `${browserTimezone.name} GMT(${browserTimezone.value})`
      );
      if (timezone) {
        this.selectedTimezone = timezone.id;
      }
    }

    this.store.select(selectCurrentUser).subscribe((user) => {
      this.currentUser = user;
    });

    if (this.data && this.data.schedules) {
      this.data.schedules.forEach((item) => {
        const schedule = this.schedules.find(
          (d) => DAYS_OF_WEEK[d.weekDay] === item.Day
        );

        if (schedule) {
          schedule.start = new Date(item.StartTime);
          schedule.end = new Date(item.EndTime);
          schedule.available = item.Available;
          schedule.id = item.Id;
        }
      });
    }
  }

  timeChanged(schedule: ISchedule) {
    const index = this.schedules.findIndex(
      (d) => d.weekDay === schedule.weekDay
    );
    const oldSchedule = this.schedules[index];
    this.schedules.splice(index, 1, { ...oldSchedule, ...schedule });
    this.cdr.detectChanges();
  }

  save() {
    const schedules: PersonalScheduleDTO[] = this.schedules
      .filter((d) => (d.start && d.end) || d.id)
      .map((d) => {
        const StartTime = moment(d.start).format(ISO_DATETIME_FORMAT);
        const EndTime = moment(d.end).format(ISO_DATETIME_FORMAT);

        return {
          Available: d.available,
          Day: DAYS_OF_WEEK[d.weekDay] as string,
          EndTime,
          ScheduleName: 'Custom',
          StartTime,
          TimeZone: this.selectedTimezone,
          UserId: this.currentUser?.Id!,
        };
      });
    this.dialogRef.close(schedules);
  }

  setTimezone(timezone: string) {
    this.selectedTimezone = timezone;
  }
}
