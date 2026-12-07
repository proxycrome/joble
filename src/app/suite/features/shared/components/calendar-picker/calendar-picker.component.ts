import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import dayjs from 'dayjs';

@Component({
  selector: 'app-calendar-picker',
  templateUrl: './calendar-picker.component.html',
  styleUrls: ['./calendar-picker.component.scss']
})
export class CalendarPickerComponent implements OnInit {
  @Output() todoDate = new EventEmitter<any>();

  constructor() {
    this.selectedRangeCalendarTimeRight = {
      startDate: dayjs().startOf('day'),
      endDate: dayjs().endOf('day'),
    };  
  }

  ngOnInit() {
  }


  dropsDown = 'down';
  dropsUp = 'up';
  opensRight = 'right';
  opensCenter = 'center';
  opensLeft = 'left';
  selectedRangeCalendarTimeRight: any={
    startDate: dayjs().startOf('day'),
    endDate: dayjs().endOf('day'),
  };
  maxDate?: dayjs.Dayjs;
  minDate?: dayjs.Dayjs;
  invalidDates: dayjs.Dayjs[] = [];
  ranges: any = {
      'Today': [dayjs(), dayjs()],
      'Later': [dayjs().add(1, 'hour'), dayjs().add(2, 'hours')],
      'Tomorrow': [dayjs().add(1, 'day'), dayjs().add(1, 'day')],
      'This weekend': [dayjs().day(6), dayjs().day(7)], // Saturday to Sunday
      'Next week': [dayjs().add(1, 'week').startOf('week'), dayjs().add(1, 'week').endOf('week')],
      'Next weekend': [dayjs().add(1, 'week').day(6), dayjs().add(1, 'week').day(7)], // Next Saturday to Sunday
      '2 weeks': [dayjs(), dayjs().add(2, 'week')],
      '4 weeks': [dayjs(), dayjs().add(4, 'week')]
  };
  localeTime = {
    firstDay: 1,
    startDate: dayjs().startOf('day'),
    endDate: dayjs().endOf('day'),
    format: 'DD.MM.YYYY HH:mm:ss',
    applyLabel: 'Apply',
    cancelLabel: 'Cancel',
    fromLabel: 'From',
    toLabel: 'To',
  };
  locale = {
    firstDay: 1,
    startDate: dayjs().startOf('day'),
    endDate: dayjs().endOf('day'),
    format: 'DD.MM.YYYY',
    applyLabel: 'Apply',
    cancelLabel: 'Cancel',
    fromLabel: 'From',
    toLabel: 'To',
  };
  tooltips = [
    { date: dayjs(), text: 'Today is just unselectable' },
    { date: dayjs().add(2, 'days'), text: 'Yeeeees!!!' },
  ];


  isInvalidDate = (m: dayjs.Dayjs) => {
    return this.invalidDates.some((d) => d.isSame(m, 'day'));
  };

  isCustomDate = (date: dayjs.Dayjs) => {
    return date.month() === 0 || date.month() === 6 ? 'mycustomdate' : false;
  };

  isTooltipDate = (m: dayjs.Dayjs) => {
    const tooltip = this.tooltips.find((tt) => tt.date.isSame(m, 'day'));
    return tooltip ? tooltip.text : false;
  };

  datesUpdatedRange($event: any) {
    this.selectedRangeCalendarTimeRight = {
      startDate: dayjs($event.startDate),
      endDate: dayjs($event.endDate),
    }
    this.todoDate.emit(this.selectedRangeCalendarTimeRight);
  }


  datesUpdatedInline($event: Object) {
    console.log('inline', $event);
  }

  onChanges(event:any) {
    console.log('value changes', event);
  }

  onRangeChanges(event:any){
    const {Label,dates}=event;
    this.selectedRangeCalendarTimeRight = {
      startDate: dayjs(dates[0]),
      endDate: dayjs().endOf(dates[1]),
    }
  }

}
