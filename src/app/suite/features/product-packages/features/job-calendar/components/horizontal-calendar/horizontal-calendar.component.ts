import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import * as moment from 'moment';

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
  @Input() displayTitle: boolean = false;
  readonly dateToday = moment().startOf('D').toDate();
  private readonly numberOfDaysToDisplay = 30;
  private direction = 1;
  calendarDates: Date[] = [];

  ngOnInit(): void {
    for (let index = 0; index < this.numberOfDaysToDisplay; index++) {
      const currentDay = moment().startOf('D');
      this.calendarDates.push(currentDay.add(index, 'd').toDate());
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

  selectedDate(date: Date) {
    this.selectedDateEmitter.emit(date);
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
}
