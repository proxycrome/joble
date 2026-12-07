import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import * as moment from 'moment';
import { CalendarDateService } from 'src/app/suite/features/shared/services/calendar-date.service';

@Component({
  selector: 'app-horizontal-calendar',
  templateUrl: './horizontal-calendar.component.html',
  styleUrls: ['./horizontal-calendar.component.scss'],
})
export class HorizontalCalendarComponent implements OnInit {
  /**
   * @TODO: Go to Today when it's not in view
   */

  @ViewChild('dateWrapper') dateWrapperRef!: ElementRef<HTMLDivElement>;
  @Output() selectedDateEmitter = new EventEmitter<Date>();
  @Input() dateCardWidth = 74;
  @Input() displayTitle: boolean = true;
  @Input() numberOfDaysToDisplay = 30;
  @Input() dateToday: Date = moment().startOf('D').toDate();
  private direction = 1;
  calendarDates: Date[] = [];
  @Input() startDate?: Date;
  @Input() onStart: boolean = true;
  currentDate = moment().startOf('D').toDate();
  @Input() showToday: boolean = false;

  @Input() CalendarType: string = 'day';
  currentWeek: Date = moment().startOf('w').toDate();
  @Input() startWeek: Date = moment().startOf('w').toDate();
  @Input() numberOfWeeksToDisplay = 30;
  calendarWeeks: { start: Date, end: Date, week: number }[] = []

  constructor(private selectDate: CalendarDateService) { }

  ngOnInit(): void {
    if (!this.dateToday) this.dateToday = moment().startOf('D').toDate();
    this.onStart && this.selectedDate(this.dateToday);

    for (let index = 0; index < this.numberOfDaysToDisplay; index++) {
      const currentDay = moment(this.dateToday).startOf('D');
      this.calendarDates.push(currentDay.add(index, 'd').toDate());
    }

    for (let i = 0; i < this.numberOfWeeksToDisplay; i++) {
      const currentweek = moment(this.currentWeek).startOf('w');
      this.calendarWeeks.push(
        {
          start: currentweek.add(i, 'w').toDate(),
          week: moment(currentweek).week(),
          end: currentweek.add(i, 'w').add(6, 'd').toDate()
        }
      )
    }
    // this.onMoveLeft();
  }

  onMoveLeft() {
    const firstDate = this.calendarDates[0];
    this.calendarDates.unshift(moment(firstDate).subtract(1, 'd').toDate());
    this.direction = -1;
    this.scrollDate();
  }

  onMoveRight() {
    const lastDate = this.calendarDates[this.calendarDates.length - 1];
    this.calendarDates.push(moment(lastDate).add(1, 'd').toDate());
    this.direction = 1;
    this.scrollDate();
  }

  onWeekLeft() {
    const firstDate = this.calendarWeeks[0];
    this.calendarWeeks.unshift(
      {
        start: moment(firstDate.start).subtract(1, 'w').toDate(),
        week: firstDate.week = firstDate.week - 1,
        end: moment(firstDate.start).subtract(1, 'w').add(6, 'd').toDate(),
      }
    );
    this.direction = -1;
    this.scrollDate();
  }

  onWeekRight() {
    const lastDate = this.calendarWeeks[this.calendarWeeks.length - 1];
    this.calendarWeeks.push(
      {
        start: moment(lastDate.start).add(1, 'w').toDate(),
        week: lastDate.week = lastDate.week + 1,
        end: moment(lastDate.start).add(1, 'w').add(6, 'd').toDate(),
      }  
    );

    // moment(lastDate).add(1, 'd').toDate()
    this.direction = 1;
    this.scrollDate();
  }

  selectedDate(date: Date) {
    this.dateToday = date;
    this.selectDate.subject.next(date);
    this.selectedDateEmitter.emit(date);
  }

  selectedWeek(week: any) {
    this.selectedDateEmitter.emit(week)
    this.startWeek = week.start
  }

  trackFnBy(index: number) {
    return index;
  }

  private scrollDate() {
    if (this.dateWrapperRef?.nativeElement) {
      this.dateWrapperRef.nativeElement.scrollLeft +=
        0.9 * this.dateCardWidth * this.direction;
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['startDate']) {
      this.generateCalendarDates();
    }

    if(changes['CalendarType']){
      this.CalendarType = changes['CalendarType'].currentValue
    }
  }

  generateCalendarDates() {
    this.calendarDates = [];
    const startMoment = moment(this.startDate).startOf('D');
    for (let index = 0; index < this.numberOfDaysToDisplay; index++) {
      this.calendarDates.push(startMoment.clone().add(index, 'd').toDate());
    }
  }
}
