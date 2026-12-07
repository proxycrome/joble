import {
  Component,
  ElementRef,
  Inject,
  LOCALE_ID,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { MatDatepicker } from '@angular/material/datepicker';
import { ActivatedRoute } from '@angular/router';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { Subject, finalize, takeUntil } from 'rxjs';
import { RAW_TIME_ZONES } from 'src/app/suite/features/shared/constants/raw-timezones.constant';
import { TIME_ZONES } from 'src/app/suite/features/shared/constants/timezones.constant';
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';
import { TimeBreakdown } from 'src/app/suite/features/shared/models/project/meeting.model';
import { MeetingService } from 'src/app/suite/features/shared/services/meeting.service';
const ISO_DATEONLY_FORMAT = 'YYYY-MM-DDT00:00:00';

@Component({
  selector: 'app-session',
  templateUrl: './session.component.html',
  styleUrls: ['./session.component.scss'],
  encapsulation: ViewEncapsulation.Emulated,
})
export class SessionComponent {
  private unsubscribe$: Subject<void> = new Subject();
  @ViewChild('keepOpen') _input!: ElementRef;

  pageLoading: boolean = true;
  bookingId: any;
  currentBooking: any;
  date: any;
  questionnaire: boolean = false;
  step: number = 1;
  time: any;
  timeZoneList = TIME_ZONES;
  timeZoneListFilter = TIME_ZONES;
  timezone: any;
  bookUser: any;
  guests: any;
  timePeriod: any = [];
  message: string = '';
  periodsArray: any;
  companyDetails: any;
  timeSlotMap: Record<string, { slots: string[]; id: string }> = {};
  selectedTimeSlots: string[] = [];
  activeSlotId?: string;
  selectedSlotId?: string;

  constructor(
    private meeting$: MeetingService,
    private activatedRoute: ActivatedRoute,
    private toastr: ToastrService,
    @Inject(LOCALE_ID) public localeValue: string
  ) {
    this.activatedRoute.params.subscribe((el: any) => (this.bookingId = el.id));
  }

  ngOnInit(): void {
    this.getBooking();
    const timezone = (
      Intl.DateTimeFormat().resolvedOptions().timeZone ?? ''
    ).toLowerCase();
    const rawTimeZone = RAW_TIME_ZONES.find(
      (d) => d.name.toLowerCase() === timezone
    );
    if (rawTimeZone) {
      let zone = this.timeZoneList.find(
        (el: any) =>
          el.id.toLowerCase() === rawTimeZone.abbreviation.toLowerCase()
      );
      this.timezone = zone;
    }
  }

  openCalendar(picker: MatDatepicker<Date>) {
    // this.setPeriods()
    setTimeout(() => {
      picker.open();
    }, 500);
    // this._input.nativeElement.click()
  }

  getBooking() {
    this.message = '';
    this.meeting$
      .getExternalMeetingbyId(this.bookingId)
      .pipe(
        takeUntil(this.unsubscribe$),
        finalize(() => (this.pageLoading = false))
      )
      .subscribe({
        next: (res) => {
          if (res) {
            this.currentBooking = res.Data.ExternalMeeting;
            this.bookUser = res.Data.CreatedBy;
            res.Data.CompanyDetails
              ? (this.companyDetails = res.Data.CompanyDetails)
              : null;
            // this.timePeriod = this.currentBooking?.PersonalSchedule.TimeBreakDown.split(',')

            if (this.currentBooking.ExternalMeetingTimeBreakDowns.length)
              this.getTimePeriods();

            if (this.currentBooking.IsLocked) {
              this.message = 'This meeting has been locked by the Creator';
              return;
            }
            if (this.currentBooking.CanBookEndDate) {
              let today = moment(this.currentBooking.CanBookEndDate).isBefore();
              if (today) {
                this.message = 'This Meeting has exceeded its booking time';
                return;
              }
            }
            // this._input.nativeElement.click()
          }
        },
        error: (err) => {
          this.message = httpErrorMessage(err);
        },
      });
  }

  dateFilter = (d: Date | null): boolean => {
    // const day = (d || new Date()).getDay();
    // let shedu = this.currentBooking.ExternalMeetingTimeBreakDowns;
    // let exist = shedu.find((e: any) => day == this.getrevDay(e.DayOfTheWeek));
    // if (exist) return true;
    // else return false;
    const key = moment(d).format(ISO_DATEONLY_FORMAT);
    const item = this.timeSlotMap[key];
    let filtered = item ? item.slots.length > 0 : false;
    return filtered;
  };

  // getTimePeriods() {
  //   const startDate = new Date(
  //     moment(this.currentBooking.CanBookStartDate).format(ISO_DATEONLY_FORMAT)
  //   );
  //   const endDate = new Date(
  //     moment(this.currentBooking.CanBookEndDate).format(ISO_DATEONLY_FORMAT)
  //   );
  //   const breakdowns = (
  //     this.currentBooking.ExternalMeetingTimeBreakDowns || []
  //   ).sort((a: any, b: any) => {
  //     return a.DayOfTheWeek.localeCompare(b.DayOfTheWeek);
  //   });
  //   const breakdownWeekDaysMap: Record<string, any[]> = {};

  //   for (const item of breakdowns) {
  //     breakdownWeekDaysMap[item.DayOfTheWeek] =
  //       breakdownWeekDaysMap[item.DayOfTheWeek] || [];
  //     breakdownWeekDaysMap[item.DayOfTheWeek].push(item);
  //   }

  //   let date = moment(startDate);

  //   for (const breakdowns of Object.values(breakdownWeekDaysMap)) {
  //     let current = moment(date).startOf('week');

  //     for (const breakdown of breakdowns) {
  //       current
  //         .set('weekday', this.getrevDay(breakdown.DayOfTheWeek))
  //         .startOf('days');
  //       if (current.isBefore(moment().startOf('date'))) {
  //         current.add(1, 'week');
  //       }
  //       const key = current.format(ISO_DATEONLY_FORMAT);
  //       const timeBreakDown = breakdown.TimeBreakDown ?? '';
  //       this.timeSlotMap[key] = (
  //         timeBreakDown !== '' ? timeBreakDown.split(',') : []
  //       ).filter((slot: string) => {
  //         const now = moment();
  //         const [hours, minutes] = slot.split(':').map((d) => Number(d));
  //         const currentDate = current
  //           .clone()
  //           .set('hours', hours)
  //           .set('minutes', minutes);
  //         const distanceInMinutes = currentDate.diff(now, 'minutes');

  //         if (currentDate.isSame(now, 'day')) {
  //           return distanceInMinutes >= 30;
  //         }

  //         return slot;
  //       });
  //       current.add(1, 'week');
  //     }
  //   }
  //   console.log(this.timeSlotMap);

  //   // this.periodsArray = [];
  //   // this.currentBooking.ExternalMeetingTimeBreakDowns.map((a: any) => {
  //   //   let hasday = this.periodsArray.find((e: any) => e.day == a.DayOfTheWeek7);
  //   //   if (hasday) {
  //   //     hasday.times.push(...a.TimeBreakDown.split(','));
  //   //   } else
  //   //     this.periodsArray.push({
  //   //       day: a.DayOfTheWeek,
  //   //       times: a.TimeBreakDown ? [...a.TimeBreakDown.split(',')] : [],
  //   //     });
  //   // });
  // }

  // setPeriods() {
  //   if (!this.date) return;

  //   let isToday = moment(this.date).add(1, 'day').isSameOrAfter();
  //   if (isToday) {
  //     let day = this.getDay(new Date(this.date).getDay());
  //     let times = this.periodsArray.filter((a: any) => a.day == day);
  //     if (times.length) {
  //       let tempTimes: any[] = [];
  //       times.map((e: any) => tempTimes.push(...e?.times));
  //       this.timePeriod = tempTimes
  //         .filter(this.onlyUnique)
  //         .sort((a, b) => a - b);
  //     }
  //     console.log(times);

  //     // this.timePeriod = this.periodsArray.find((a: any) => a.day == day)?.times
  //     if (!this.timePeriod) {
  //       this.date = null;
  //       this.toastr.warning('No session remaining for ' + day);
  //     }
  //   } else {
  //     this.date = null;
  //     this.toastr.warning('You cannot select a past date', 'Warning');
  //   }
  // }

  getTimePeriods() {
    const breakdowns: TimeBreakdown[] =
      this.currentBooking.ExternalMeetingTimeBreakDowns || [];
    breakdowns.forEach((item) => {
      if (item.Date) {
        const key = moment(item.Date)
          .startOf('day')
          .format(ISO_DATEONLY_FORMAT);

        const slots = (
          item.TimeBreakDown !== '' ? item.TimeBreakDown.split(',') : []
        ).filter((slot: string) => {
          const now = moment();
          const [hours, minutes] = slot.split(':').map((d) => Number(d));
          const currentDate = moment(item.Date)
            .startOf('days')
            .set('hours', hours)
            .set('minutes', minutes);
          const distanceInMinutes = currentDate.diff(now, 'minutes');

          if (currentDate.isSame(now, 'day')) {
            return distanceInMinutes >= 30;
          }

          return !(item.SelectedTimeSlots ?? '').trim().includes(slot.trim());
        });

        this.timeSlotMap[key] = { slots, id: item.Id };
      }
    });

    console.log(this.timeSlotMap);
  }

  getDay(day: number) {
    return day == 1
      ? 'Monday'
      : day == 2
      ? 'Tuesday'
      : day == 3
      ? 'Wednesday'
      : day == 4
      ? 'Thursday'
      : day == 5
      ? 'Friday'
      : day == 6
      ? 'Saturday'
      : day == 7
      ? 'Sunday'
      : '';
  }

  getrevDay(day: string) {
    return day == 'Monday'
      ? 1
      : day == 'Tuesday'
      ? 2
      : day == 'Wednesday'
      ? 3
      : day == 'Thursday'
      ? 4
      : day == 'Friday'
      ? 5
      : day == 'Saturday'
      ? 6
      : day == 'Sunday'
      ? 0
      : 8;
  }

  checkMinDate(min: any) {
    if (moment().isAfter(min)) return moment().toDate();
    else return min;
  }

  next(data: any) {
    this.guests = data;
    this.step = this.step + 1;
  }

  onlyUnique(value: any, index: number, array: any) {
    return array.indexOf(value) === index;
  }

  getInitials(text: any) {
    return `${text.FirstName.slice(0, 1)}${text.LastName.slice(0, 1)}`;
    // return 'MA'
  }

  onKey(value: any) {
    this.timeZoneList = this.search(value);
  }

  search(value: any) {
    let filter = value.toLowerCase();
    return this.timeZoneListFilter.filter(
      (option: any) =>
        option.name.toLowerCase().includes(filter) ||
        option.id.toLowerCase().includes(filter) ||
        option.value.toLowerCase().includes(filter)
    );
  }

  filterTime(array: any) {
    if (array.length) {
      for (let i = 0; i < array.length; i++) {}
    }
  }

  onSelectDate() {
    const key = moment(this.date).format(ISO_DATEONLY_FORMAT);
    let slots: string[] = [];
    let id = '';
    if (this.timeSlotMap[key]) {
      const item = this.timeSlotMap[key];
      slots = item.slots ?? [];
      id = item.id;
    }
    this.selectedTimeSlots = slots;
    this.activeSlotId = id;
    this.time = null;
    setTimeout(() => {
      const timeSlots = document.querySelector('#time-slot-pane');
      if (timeSlots) timeSlots.scrollIntoView({ behavior: 'smooth' });
    }, 10);
  }

  exit() {
    const site = this.currentBooking.SiteUrl || '';
    window.location.href = site || 'https://joble.app/';
  }

  startExitCountDown() {
    setTimeout(() => this.exit(), 5000);
  }

  confirm() {
    this.lockOrUnLockBookingSlot(this.selectedSlotId, false);
    this.selectedSlotId = this.activeSlotId;
    this.lockOrUnLockBookingSlot(this.selectedSlotId, true);
    this.step += 1;
  }

  lockOrUnLockBookingSlot(id?: string, lock = true) {
    if (!id) return;
    this.meeting$
      .lockOrUnLockExternalBooking({
        TimeBreakDownId: id,
        ExternalMeetingId: this.bookingId,
        Lock: lock,
      })
      .subscribe({ next: () => {}, error: () => {} });
  }
}
