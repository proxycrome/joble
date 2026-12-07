import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { environment } from 'src/environments/environments';
import { JpCalendarView } from '../../../../../shared/models/calendar/calendar-view.model';
import { CalendarDateService } from 'src/app/suite/features/shared/services/calendar-date.service';

@Component({
  selector: 'app-calendar-view-selection',
  templateUrl: './calendar-view-selection.component.html',
  styleUrls: ['./calendar-view-selection.component.scss'],
})
export class CalendarViewSelectionComponent implements OnInit{
  @Output() selectedViewEmitter = new EventEmitter<JpCalendarView>();
  @Input() view: JpCalendarView = JpCalendarView.Day;
  @Input() externalView: JpCalendarView = JpCalendarView.Week;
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
  label: any;

  constructor(private calendarService: CalendarDateService){}

  ngOnInit(): void{
    this.calendarService.setday$.subscribe(
      (res: any) => {
        if (res) {
          this.label = 'Day';
        }
      }
    )
    this.calendarService.viewdata$.subscribe(
      (res: any) => {
        if (res) {
          this.view = res.charAt(0).toUpperCase() + res.slice(1);
        }
      }
    )
  }

  setExternalView(calendarView: JpCalendarView) {
    this.externalView = calendarView;
    this.label = '';
    this.calendarService.daysubject.next(false);
    this.selectedViewEmitter.emit(this.externalView);
  }

  setView(calendarView: JpCalendarView) {
    this.view = calendarView;
    this.label = '';
    this.calendarService.daysubject.next(false);
    this.selectedViewEmitter.emit(this.view);
  }

  trackFnBy(index: number) {
    return index;
  }
}
