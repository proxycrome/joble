import { Component, EventEmitter, Input, Output } from '@angular/core';
import { environment } from 'src/environments/environments';
import { JpCalendarView } from '../../../../../shared/models/calendar/calendar-view.model';

@Component({
  selector: 'app-calendar-view-selection',
  templateUrl: './calendar-view-selection.component.html',
  styleUrls: ['./calendar-view-selection.component.scss'],
})
export class CalendarViewSelectionComponent {
  @Output() selectedViewEmitter = new EventEmitter<JpCalendarView>();
  @Input() view: JpCalendarView = JpCalendarView.Day;
  @Input() type: string = 'general'

  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly ViewOptions = [
    {
      label: 'Day',
      value: JpCalendarView.Day,
    },
    {
      label: 'Week',
      value: JpCalendarView.Week,
    },
    {
      label: 'Month',
      value: JpCalendarView.Month,
    },
  ];

  readonly ViewOnlyOptions = [
    {
      label: 'Week',
      value: JpCalendarView.Week,
    },
    {
      label: 'Month',
      value: JpCalendarView.Month,
    },
  ];

  setView(calendarView: JpCalendarView) {
    this.view = calendarView;
    this.selectedViewEmitter.emit(this.view);
  }

  trackFnBy(index: number) {
    return index;
  }
}
