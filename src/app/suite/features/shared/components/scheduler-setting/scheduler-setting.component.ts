import {
  Component,
  EventEmitter,
  Inject,
  OnInit,
  Optional,
  Output,
  ChangeDetectorRef,
} from '@angular/core';
import { AiOnboardingService } from '../../services/ai-onboarding.service';
import { TIME_ZONES } from 'src/app/suite/features/shared/constants/timezones.constant';
import * as moment from 'moment';
import { sheduleModal } from '../../models/project/schedule.model';
import { ScheduleService } from '../../services/schedule.service';
import { SuccessfulScheduleCreationComponent } from '../../../product-packages/features/job-calendar/components/modal/successful-schedule-creation/successful-schedule-creation.component';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogRef,
} from '@angular/material/dialog';
import { Observable, Subject, take, takeUntil } from 'rxjs';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import * as authActions from '@store/auth.store';
import * as ScheduleActions from '@store/schedule.store';
import * as aiActions from '@store/ai-avatar.store';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';
import { userProfileModel } from '../../models/user/profile.model';
import { DatePipe } from '@angular/common';
import { parse, addDays, startOfDay, format } from 'date-fns';
import { fetchSchedules } from '@store/schedule.store';
import { ScheduleModel } from '../../models/others/schedule.model';
import { AvatarCharacterModel } from '../../models/ai-models/avatar-character';
import { httpErrorMessage } from '../../helpers/http.helper';

interface SeparatedSchedules {
  toCreate: any[];
  toUpdate: any[];
}

@Component({
  selector: 'app-scheduler-setting',
  templateUrl: './scheduler-setting.component.html',
  styleUrls: ['./scheduler-setting.component.scss'],
})
export class SchedulerSettingComponent implements OnInit {
  @Output() skipClicked = new EventEmitter<void>();
  private userId!: string;
  currentUser: userProfileModel = new userProfileModel();
  private unsubscribe: Subject<void> = new Subject();

  setTime: string = 'working-hours';

  currentCustomizationStep: number = 3;

  timezone: any;
  timeZoneList = TIME_ZONES;
  timeZoneListFilter = TIME_ZONES;
  type: string = 'work';
  day!: string;
  finalPayload: sheduleModal[] = [];
  timeError!: any;
  timeSlots: any[] = [];
  startTime!: Date;
  endTim!: Date;
  scheduleCreated: boolean = false;
  schedules!: any[];
  workSchedule!: ScheduleModel[];
  emergencySchedule!: ScheduleModel[];
  isFetchingPersonalSchedule: boolean = false;
  initialized: boolean = false;
  inputWidth: any = '5.75rem';
  avatarCharacter!: AvatarCharacterModel | null;

  readonly timeZones = TIME_ZONES.map(({ id: key, name, value }) => ({
    key,
    value: `${name} (GMT ${value})`,
  }));
  readonly startDate: Date = moment(new Date()).toDate();
  readonly endDate: Date = moment(new Date()).add(30, 'm').toDate();

  daysOptions: any = [
    {
      name: 'Sunday',
      available: false,
      time: [{ startTime: '', endTime: '' }],
    },
    {
      name: 'Monday',
      available: false,
      time: [{ startTime: '', endTime: '' }],
    },
    {
      name: 'Tuesday',
      available: false,
      time: [{ startTime: '', endTime: '' }],
    },
    {
      name: 'Wednesday',
      available: false,
      time: [{ startTime: '', endTime: '' }],
    },
    {
      name: 'Thursday',
      available: false,
      time: [{ startTime: '', endTime: '' }],
    },
    {
      name: 'Friday',
      available: false,
      time: [{ startTime: '', endTime: '' }],
    },
    {
      name: 'Saturday',
      available: false,
      time: [{ startTime: '', endTime: '' }],
    },
  ];

  joinMeetingOptions = [
    { id: 'on', value: 'ON' },
    { id: 'off', value: 'OFF' },
  ];

  reschedulePriority = [{ id: 'to-do', value: 'To-Do' }];

  rescheduleLimitation = [{ id: '12hours', value: '12 Hours' }];

  saveLoading: boolean = false;
  isScheduleModal: boolean = false;

  constructor(
    private aiOnboardingService: AiOnboardingService,
    private scheduleService: ScheduleService,
    private toastr: ToastrService,
    private dialog: MatDialog,
    private router: Router,
    private store$: Store,
    private datePipe: DatePipe,
    private cdr: ChangeDetectorRef,
    @Optional()
    @Inject(MAT_DIALOG_DATA)
    public data: { isScheduleModal: boolean; view: 'work' | 'emergency' },
    @Optional() private dialogref: MatDialogRef<SchedulerSettingComponent>
  ) {
    if (data) {
      this.isScheduleModal = data?.isScheduleModal || false;
      this.toggleTime(data.view);
    }
    this.store$
      .select(aiActions.selectAvatar)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((avatar: any) => {
        this.avatarCharacter = avatar;
      });
  }

  ngOnInit() {
    this.generateTimeSlots();
    this.getUserDetails();
    this.getPersonalSchedule();
  }

  toggleTime(time: string) {
    this.initialized = false;
    this.type = time;
    this.reset();
    let schedules;
    if (time.toLowerCase() === 'work') {
      schedules = this.workSchedule;
    } else if (time.toLowerCase() === 'emergency') {
      schedules = this.emergencySchedule;
    }

    if (schedules) {
      this.updateDaysOptions(schedules);
    }
  }

  previous() {
    this.currentCustomizationStep--;
    this.aiOnboardingService.changeCustomizationStep(
      this.currentCustomizationStep
    );
  }

  onKey(value: any) {
    this.timeZoneList = this.search(value);
  }

  search(value: any) {
    let filter = value.toLowerCase();
    return this.timeZoneListFilter.filter((option: any) =>
      option.name.toLowerCase().includes(filter)
    );
  }

  updateTimezone(event: any) {
    this.timezone = event;
  }

  save() {
    this.finalPayload = [];
    if (!this.timezone) {
      this.toastr.info('Please select a TIMEZONE');
      return;
    }
    // Create deep copies of workSchedule and emergencySchedule
    let workSchedule = JSON.parse(JSON.stringify(this.workSchedule));
    let emergencySchedule = JSON.parse(JSON.stringify(this.emergencySchedule));

    for (let schedule of workSchedule) {
      schedule.StartTime = this.convertToNextOccurrence(
        schedule.Day,
        schedule.StartTime
      );
      schedule.EndTime = this.convertToNextOccurrence(
        schedule.Day,
        schedule.EndTime
      );
    }
    for (let schedule of emergencySchedule) {
      schedule.StartTime = this.convertToNextOccurrence(
        schedule.Day,
        schedule.StartTime
      );
      schedule.EndTime = this.convertToNextOccurrence(
        schedule.Day,
        schedule.EndTime
      );
    }
    for (let el of this.daysOptions) {
      if (el.available) {
        for (let elTime of el.time) {
          const startTime = this.convertToNextOccurrence(
            el.name,
            elTime.startTime
          );
          const endTime = this.convertToNextOccurrence(el.name, elTime.endTime);
          if (startTime === endTime) {
            this.toastr.info(el.name + ' has the same start time and end time');
            return; // This will terminate the `save()` method
          }
          let payload: sheduleModal = {
            Day: el.name,
            ScheduleName: this.type == 'work' ? 'Work' : 'Emergency',
            Available: el.available,
            StartTime: new Date(startTime + 'Z'),
            EndTime: new Date(endTime + 'Z'),
            TimeZone: this.timezone,
            UserId: this.currentUser.UserId,
          };
          this.finalPayload.push(payload);
        }
      }
    }
    if (this.finalPayload.length < 1) {
      this.toastr.info('Please select a DAY');
      return;
    }

    let separatedSchedules: SeparatedSchedules = { toCreate: [], toUpdate: [] };

    if (this.type.toLowerCase() === 'work') {
      separatedSchedules = this.separateSchedules(
        workSchedule,
        this.finalPayload
      ) as SeparatedSchedules;
    } else if (this.type.toLowerCase() === 'emergency') {
      separatedSchedules = this.separateSchedules(
        emergencySchedule,
        this.finalPayload
      ) as SeparatedSchedules;
    }

    if (separatedSchedules.toCreate.length > 0) {
      this.createSchedule(separatedSchedules.toCreate);
    }
    if (separatedSchedules.toUpdate.length > 0) {
      this.updateSchedule(separatedSchedules.toUpdate);
    }
  }

  private showSuccessModal() {
    this.saveLoading = false;
    this.dialog
      .open(SuccessfulScheduleCreationComponent, {
        panelClass: 'successful-schedule-creation-modal',
      })
      .afterClosed()
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.store$.dispatch(
            ScheduleActions.fetchSchedules({ compId: this.currentUser.UserId })
          );
          // this.router.navigate(['/suite/pkg/project/company-dashboard'])
        },
      });
  }

  toggleSlider(event: MatSlideToggleChange, day: any) {
    day.available = event.checked;
  }

  getUserDetails() {
    this.store$
      .select(authActions.selectCurrentUserProfile)
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((user) => {
        user ? (this.currentUser = user) : null;
      });
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return this.datePipe.transform(date, 'yyyy-MM-ddTHH:mm:ss.SSSZ')!;
  }

  reset() {
    const firstTimeSlot = this.timeSlots[0]?.value || '';
    this.daysOptions.forEach((dayOption: any) => {
      dayOption.available = false;
      dayOption.time[0].startTime = firstTimeSlot;
      dayOption.time[0].endTime = firstTimeSlot;
    });

    this.finalPayload = [];
  }

  close() {
    this.dialogref.close();
  }

  generateTimeSlots() {
    this.timeSlots = [];
    const currentTime = new Date();
    const startHour = currentTime.getHours();
    const startMinute = currentTime.getMinutes();
    const currentHour = startHour + Math.ceil(startMinute / 15) * 0.25;

    // Generate time slots for the next 24 hours
    for (let i = currentHour; i < currentHour + 24; i += 0.25) {
      let hour24 = Math.floor(i) % 24;
      let hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24; // Convert to 12-hour format
      const minute = (i % 1) * 60;
      const formattedHour = hour12.toString().padStart(2, '0');
      const formattedMinute = minute.toString().padStart(2, '0');
      const period = hour24 >= 12 ? ' PM' : ' AM';
      this.timeSlots.push({
        value: `${formattedHour}:${formattedMinute}${period}`,
      });
    }
  }

  setTimeValue(field: string, value: any, dayName: any, index: number) {
    if (!this.initialized) return;

    const day = this.daysOptions.find(
      (el: { name: void }) => el.name === dayName
    );

    if (field === 'startTime') {
      day.time[index].startTime = value?.value || value;
    } else if (field === 'endTime') {
      day.time[index].endTime = value?.value || value;

      const start = day.time[index].startTime;
      const end = day.time[index].endTime;

      if (start > end) {
        // this.toastr.info('Start Time must not be greater than End Time');
        // day.time[index].endTime = '';
      }
      // this.cdr.detectChanges()
    }
  }

  convertToNextOccurrence(dayString: string, timeString: any): any {
    let currentDate = new Date();
    let time = parse(timeString, 'hh:mm a', currentDate);
    let dayOfWeek = [
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
    ].indexOf(dayString);
    let nextDay = addDays(
      startOfDay(currentDate),
      (dayOfWeek + 7 - currentDate.getDay()) % 7
    );
    let nextOccurrence = new Date(nextDay);
    nextOccurrence.setHours(time.getHours(), time.getMinutes(), 0, 0);
    let formattedNextOccurrence = format(
      nextOccurrence,
      "yyyy-MM-dd'T'HH:mm:ss"
    );
    return formattedNextOccurrence;
  }

  updateJoinMeetingOption(field: string, value: any) {}

  editSchedule(time: string) {
    this.initialized = false;
    this.scheduleCreated = false;
    this.type = time;
    this.reset();
    let schedules;
    if (time.toLowerCase() === 'work') {
      schedules = this.workSchedule;
    } else if (time.toLowerCase() === 'emergency') {
      schedules = this.emergencySchedule;
    }
    if (schedules) {
      this.updateDaysOptions(schedules);
    }
  }

  getPersonalSchedule() {
    this.scheduleService.getSchedules(this.currentUser.UserId).subscribe({
      next: (res) => {
        this.schedules = res;
        const separatedSchedules = this.separateSchedulesByName(this.schedules);
        this.workSchedule = separatedSchedules.Work;
        this.emergencySchedule = separatedSchedules.Emergency;
        let schedules = this.workSchedule;

        if (this.type.toLowerCase() === 'emergency') {
          schedules = this.emergencySchedule;
        }
        this.updateDaysOptions(schedules);
        // this.scheduleCreated = res.length > 0;
      },
      error: (err: HttpErrorResponse) => {
        const errorMessage = httpErrorMessage(err);
        this.toastr.error(errorMessage, 'Oops!');
      },
    });
  }

  separateSchedules(existingSchedules: sheduleModal[], newSchedules: any[]) {
    const toUpdate: any[] = [];
    const toCreate: any[] = [];

    newSchedules.forEach((newSchedule) => {
      let shouldUpdate = false;

      const newStart = new Date(newSchedule.StartTime!).getTime();
      const newEnd = new Date(newSchedule.EndTime!).getTime();

      existingSchedules.forEach((existingSchedule) => {
        const existingStart = new Date(
          existingSchedule.StartTime! + 'Z'
        ).getTime();
        const existingEnd = new Date(existingSchedule.EndTime! + 'Z').getTime();

        // Check if the new schedule overlaps with the existing schedule
        if (
          (newStart >= existingStart && newStart <= existingEnd) ||
          (newEnd >= existingStart && newEnd <= existingEnd) ||
          (newStart <= existingStart && newEnd >= existingEnd)
        ) {
          shouldUpdate = true;
          const updatedSchedule = {
            ...existingSchedule,
            ...newSchedule,
            Id: existingSchedule.Id,
          };
          toUpdate.push(updatedSchedule);
        }
      });

      if (!shouldUpdate) {
        toCreate.push(newSchedule);
      }
    });

    return { toUpdate, toCreate };
  }

  createSchedule(schedule: sheduleModal[]) {
    this.saveLoading = true;
    this.scheduleService.addSchedule(schedule).subscribe({
      next: () => {
        this.saveLoading = false;
        this.reset();
        this.finalPayload = [];
        this.getPersonalSchedule();
        // this.toastr.success('Schedule Created Successfully');
        if (this.isScheduleModal) {
          this.close();
          return;
        }
        // this.initialized = false;
        this.scheduleCreated = true;
      },
      error: (err: HttpErrorResponse) => {
        schedule = [];
        this.saveLoading = false;
        this.finalPayload = [];
        const errorMessage =
          err?.error?.ResponseMessage ||
          'An error occurred. Kindly try again later';
        this.toastr.error(errorMessage, 'Oops!');
      },
    });
  }

  updateSchedule(schedule: sheduleModal[]) {
    this.saveLoading = true;
    this.scheduleService.updateSchedule(schedule).subscribe({
      next: () => {
        this.saveLoading = false;
        this.finalPayload = [];
        this.getPersonalSchedule();
        // this.toastr.success('Schedule Updated Successfully');
        if (this.isScheduleModal) {
          this.close();
          return;
        }
        // this.initialized = false;
        this.scheduleCreated = true;
      },
      error: (err: HttpErrorResponse) => {
        schedule = [];
        this.saveLoading = false;
        this.finalPayload = [];
        const errorMessage =
          err?.error?.ResponseMessage ||
          'An error occurred. Kindly try again later';
        this.toastr.error(errorMessage, 'Oops!');
      },
    });
  }

  separateSchedulesByName(schedules: ScheduleModel[]): {
    Work: ScheduleModel[];
    Emergency: ScheduleModel[];
  } {
    const workSchedules: ScheduleModel[] = [];
    const emergencySchedules: ScheduleModel[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Set to the start of the day

    for (let schedule of schedules) {
      // if (new Date(schedule.StartTime) >= today) {
      if (schedule.ScheduleName === 'Work') {
        schedule.StartTime = this.convertTimeFormat(schedule.StartTime);
        schedule.EndTime = this.convertTimeFormat(schedule.EndTime);
        workSchedules.push(schedule);
      } else if (schedule.ScheduleName === 'Emergency') {
        schedule.StartTime = this.convertTimeFormat(schedule.StartTime);
        schedule.EndTime = this.convertTimeFormat(schedule.EndTime);
        emergencySchedules.push(schedule);
      }
      // }
    }
    return { Work: workSchedules, Emergency: emergencySchedules };
  }

  addNewTime(dayName: any) {
    const day = this.daysOptions.find(
      (el: { name: void }) => el.name === dayName
    );
    const newTime = { startTime: '', endTime: '' };
    day.time.push(newTime);
  }

  removeTime(dayName: any, index: number) {
    const day = this.daysOptions.find(
      (el: { name: void }) => el.name === dayName
    );
    if (day) {
      day.time.splice(index, 1);
    }
  }

  convertTimeFormat(dateTimeStr: any): any {
    // const date = new Date(dateTimeStr);
    // let hours = date.getHours();
    // const minutes = date.getMinutes();
    // const ampm = hours >= 12 ? 'PM' : 'AM';
    // hours = hours % 12;
    // hours = hours ? hours : 12; // the hour '0' should be '12'
    // const minutesStr = minutes < 10 ? '0' + minutes : minutes;
    // console.log(`${hours}:${minutesStr} ${ampm}`);
    return moment(dateTimeStr).format('hh:mm A'); //`${hours}:${minutesStr} ${ampm}`;
  }

  checkToggle(scheduleType: string) {
    let schedules;
    if (scheduleType.toLowerCase() === 'work') {
      schedules = this.workSchedule;
    } else if (scheduleType.toLowerCase() === 'emergency') {
      schedules = this.emergencySchedule;
    }

    if (schedules) {
      const dayCount = schedules.reduce(
        (acc: { [key: string]: number }, schedule) => {
          acc[schedule.Day] = (acc[schedule.Day] || 0) + 1;
          return acc;
        },
        {}
      );

      for (let schedule of schedules) {
        const day = this.daysOptions.find(
          (el: { name: any }) => el.name === schedule.Day
        );
        if (day) {
          day.available = true;
          if (dayCount[schedule.Day] > 1) {
            const newTime = { startTime: new Date(), endTime: new Date() };
            day.time.push(newTime);
          }
        }
        dayCount[schedule.Day]--;
      }
    }
  }

  getScheduleTime(dayName: any, index: any): any {
    if (this.type === 'work' || this.type === 'Work') {
      const day = this.workSchedule.find((el) => el?.Day === dayName);
      return day;
    } else if (this.type === 'emergency' || this.type === 'Emergency') {
      const day = this.emergencySchedule.find((el) => el?.Day === dayName);
      return day;
    }
  }

  updateDaysOptions(workSchedule: any[]): void {
    this.reset();
    this.daysOptions.forEach(
      (dayOption: {
        name: any;
        available: any;
        time: { startTime: any; endTime: any }[];
      }) => {
        const matchingSchedules = workSchedule.filter(
          (schedule) => schedule.Day === dayOption.name
        );
        if (matchingSchedules.length > 0) {
          dayOption.available = matchingSchedules[0].Available;
          dayOption.time = matchingSchedules.map((schedule) => ({
            startTime: schedule.StartTime,
            endTime: schedule.EndTime,
          }));
        }
      }
    );
    setTimeout(() => {
      this.initialized = true;
    }, 5000);
  }

  ngAfterViewInit() {
    // this.initialized = true;
  }

  toggleWorkSchedule(event: MatSlideToggleChange) {
    const value = event.checked;

    this.updateSchedule(
      this.workSchedule.map((d) => ({
        ...d,
        Available: value,
        ScheduleIsPublic: value,
      }))
    );
  }

  toggleEmergencySchedule(event: MatSlideToggleChange) {
    const value = event.checked;

    this.updateSchedule(
      this.emergencySchedule.map((d) => ({
        ...d,
        Available: value,
        ScheduleIsPublic: value,
      }))
    );
  }

  get isWorkSchedulePublic() {
    return this.workSchedule.every((d) => d.Available);
  }

  get isEmergencySchedulePublic() {
    return this.emergencySchedule.every((d) => d.Available);
  }
}
