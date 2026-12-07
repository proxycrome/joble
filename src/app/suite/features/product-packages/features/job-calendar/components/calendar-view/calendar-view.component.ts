import {
  Component,
  ContentChild,
  Directive,
  EventEmitter,
  Inject,
  Input,
  LOCALE_ID,
  Output,
  SimpleChanges,
  TemplateRef,
} from '@angular/core';
import {
  JpCalendarEvent,
  JpCalendarView,
  JpDateAdapter,
  JpSchedulerViewDay,
  JpSchedulerViewHour,
  JpSchedulerViewHourSegment,
  JP_DAYS_IN_WEEK,
  JpHourSegments,
  IJpCalendarEventEmitter,
} from 'src/app/suite/features/shared/models/calendar/calendar-view.model';
import { addYears, endOfDay } from 'date-fns';
import {
  subPeriod,
  addPeriod,
  endOfPeriod,
  startOfPeriod,
  SchedulerEventTimesChangedEvent,
} from 'angular-calendar-scheduler';
import { Subject } from 'rxjs';
import { environment } from 'src/environments/environments';
import { WeekView, WeekViewHourSegment } from 'calendar-utils';

@Directive({
  selector: '[calendarViewCustomViewTemplate]',
})
export class CalendarViewCustomViewTemplateDirective {
  constructor(public templateRef: TemplateRef<unknown>) {}
}
@Directive({
  selector: '[calendarViewCustomCellTemplate]',
})
export class CalendarViewCustomCellTemplateDirective {
  constructor(public templateRef: TemplateRef<unknown>) {}
}

@Component({
  selector: 'app-calendar-view',
  templateUrl: './calendar-view.component.html',
  styleUrls: ['./calendar-view.component.scss'],
  
})
export class CalendarViewComponent {
  @ContentChild(CalendarViewCustomCellTemplateDirective)
  customCellTemplateContent!: CalendarViewCustomCellTemplateDirective;

  @ContentChild(CalendarViewCustomViewTemplateDirective)
  customViewTemplateContent!: CalendarViewCustomViewTemplateDirective;

  @Output() selectedWeekEventEmitter =
    new EventEmitter<IJpCalendarEventEmitter>();
  @Output() currentDateEmitter = new EventEmitter<Date>();
  @Output() currentViewEmitter = new EventEmitter<JpCalendarView>();

  @Output() emptyclick: EventEmitter<any> = new EventEmitter<any>();

  @Input() eventsData: JpCalendarEvent[] = [];
  @Input() view: JpCalendarView = JpCalendarView.Week;
  @Input() prevBtnDisabled: boolean = false;
  @Input() nextBtnDisabled: boolean = false;
  @Input() locale!: string;
  @Input() startsWithToday: boolean = true;
  @Input() showToday: boolean = true;
  @Input() showViewSelection: boolean = true;
  @Input() useCustomViewTemplate: boolean = false;
  @Input() showCalendarHeader: boolean = true;
  @Input() reset: boolean = false;
  @Input() showDate!: Date
  @Input() type: string = 'general'

  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;

  CalendarView = JpCalendarView;
  viewDate: Date = new Date();
  viewDays: number = JP_DAYS_IN_WEEK;
  minDate: Date = endOfDay(addYears(new Date(), -10));
  maxDate: Date = endOfDay(addYears(new Date(), 1));

  weekStartsOn: number = this.startsWithToday ? this.viewDate.getDay() : 1;
  activeDayIsOpen: boolean = true;
  excludeDays: number[] = [];
  dayStartHour: number = 0;
  dayEndHour: number = 23;
  hourSegments: JpHourSegments = 4;

  dayModifier!: Function;
  hourModifier!: Function;
  segmentModifier!: Function;
  eventModifier!: Function;
  refresh = new Subject<void>();

  ///new variables
  hourSegmentHeight: number = 70;
  hourSegment: number = 1;

  constructor(
    @Inject(LOCALE_ID) localeValue: string,
    private dateAdapter: JpDateAdapter
  ) {

    if (!this.locale) {
      this.locale = localeValue || 'en';
    }
    
    this.dayModifier = ((day: JpSchedulerViewDay): void => {
      day.cssClass = this.isDateValid(day.date) ? '' : 'cal-disabled';
    }).bind(this);

    this.hourModifier = ((hour: JpSchedulerViewHour): void => {
      hour.cssClass = this.isDateValid(hour.date) ? '' : 'cal-disabled';
    }).bind(this);

    this.segmentModifier = ((segment: JpSchedulerViewHourSegment): void => {
      segment.isDisabled = !this.isDateValid(segment.date);
    }).bind(this);

    this.eventModifier = ((event: JpCalendarEvent): void => {
      event.isDisabled = !this.isDateValid(event.start);
    }).bind(this);

    this.adjustViewDays();
    this.dateOrViewChanged();    
  }

  ngOnInit(): void {
        
  }

  adjustViewDays(): void {
    const currentWidth: number = window.innerWidth;
    if (currentWidth <= 450) {
      this.viewDays = 1;
    } else if (currentWidth <= 768) {
      this.viewDays = 3;
    } else {
      this.viewDays = JP_DAYS_IN_WEEK;
    }
  }

  ngOnChanges(changes: SimpleChanges): void{

    if(changes['reset']?.currentValue){
       console.log(changes['eventsData'].currentValue);
      this.eventsData = changes['eventsData'].currentValue
      this.refresh.next()
    }
    if(changes['showDate']?.currentValue){
      let day ={
        label: 'Day',
        value: JpCalendarView.Day,
      }
      this.changeView(day.value)
      this.changeDate(changes['showDate'].currentValue)
    }
  }

  changeDate(date: Date): void {
    this.viewDate = date;
    this.dateOrViewChanged();
  }

  changeView(view: JpCalendarView): void {
    this.view = view;
    this.currentViewEmitter.emit(this.view);
    this.dateOrViewChanged();
  }

  dateOrViewChanged(): void {
    if (this.startsWithToday) {
      this.prevBtnDisabled = !this.isDateValid(
        subPeriod(this.dateAdapter, JpCalendarView.Day, this.viewDate, 1)
      );
      this.nextBtnDisabled = !this.isDateValid(
        addPeriod(this.dateAdapter, JpCalendarView.Day, this.viewDate, 1)
      );
    } else {
      this.prevBtnDisabled = !this.isDateValid(
        endOfPeriod(
          this.dateAdapter,
          JpCalendarView.Day,
          subPeriod(this.dateAdapter, JpCalendarView.Day, this.viewDate, 1)
        )
      );
      this.nextBtnDisabled = !this.isDateValid(
        startOfPeriod(
          this.dateAdapter,
          JpCalendarView.Day,
          addPeriod(this.dateAdapter, JpCalendarView.Day, this.viewDate, 1)
        )
      );
    }

    if (this.viewDate < this.minDate) {
      this.changeDate(this.minDate);
    } else if (this.viewDate > this.maxDate) {
      this.changeDate(this.maxDate);
    }
     console.log(this.eventsData);

    this.currentDateEmitter.emit(this.viewDate);
  }

  dayHeaderClicked(day: JpSchedulerViewDay): void {}

  hourClicked(hour: JpSchedulerViewHour): void {}

  segmentClicked(action: string, segment: JpSchedulerViewHourSegment): void {}

  selectedEvent(event: unknown): void {
     console.log('event', event);
    this.selectedWeekEventEmitter.emit(event as IJpCalendarEventEmitter);
  }

  eventTimesChanged({
    event,
    newStart,
    newEnd,
    type,
  }: SchedulerEventTimesChangedEvent): void {
    const ev = this.eventsData.find(
      (e) => e.id === event.id
    ) as JpCalendarEvent;
    ev.start = newStart;
    ev.end = newEnd;
    this.refresh.next();
  }

  test(event: any){
     console.log(event, 'test');
    
  }

  private isDateValid(date: Date): boolean {
    return true;
  }

  onEmptySlotClicked(mouseEvent: any){
    this.emptyclick.emit(mouseEvent)
     console.log(mouseEvent, 'work');
  }
}
