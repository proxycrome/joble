import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { QuickDateOptionsComponent } from '../quick-date-options/quick-date-options.component';
import {
  DateRange,
  MatCalendar,
  MatDatepickerModule,
} from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { DatetimeInputComponent } from '../datetime-input/datetime-input.component';
import { FormControl, FormGroup } from '@angular/forms';
import { CalendarPickerDatetimeSelections } from '../models';
import moment from 'moment';
import { normalizeTime } from '../utils';

@Component({
  selector: 'app-calendar-picker',
  standalone: true,
  imports: [
    DatetimeInputComponent,
    MatMenuModule,
    MatDatepickerModule,
    MatNativeDateModule,
    QuickDateOptionsComponent,
  ],
  templateUrl: './calendar-picker.component.html',
  styleUrls: ['./calendar-picker.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class CalendarPickerComponent
  implements OnInit, AfterViewInit, OnChanges
{
  @Input() public selectedRangeValue:
    | DateRange<Date | null | undefined>
    | undefined;
  @Input() public activeSelection = CalendarPickerDatetimeSelections.StartDate;
  @Input() public width: string = 'auto';
  @Output() selectedRangeValueChange = new EventEmitter<
    DateRange<Date | null | undefined>
  >();
  @ViewChild(MatCalendar) calendar?: MatCalendar<Date>;
  @ViewChild(MatMenuTrigger) picker!: MatMenuTrigger;

  public pickerForm = new FormGroup({
    startDate: new FormControl(new Date()),
    dueDate: new FormControl(new Date(moment().add(1, 'h').toDate())),
  });
  public CalendarPickerDatetimeSelections = CalendarPickerDatetimeSelections;
  public originalSelection!: CalendarPickerDatetimeSelections;
  public focusedInput = {
    startDate: false,
    dueDate: false,
  };
  constructor() {}

  ngAfterViewInit(): void {
    this.picker.menuOpened.subscribe(() => {
      this.init();
    });
  }

  ngOnInit(): void {
    this.pickerForm.valueChanges.subscribe(({ startDate, dueDate }) => {
      this.selectedRangeValue = new DateRange(startDate, dueDate);
      this.selectedRangeValueChange.emit(this.selectedRangeValue);
      this.calendar?.updateTodaysDate();
    });
    this.originalSelection = this.activeSelection;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedRangeValue']) {
      const value = changes['selectedRangeValue'].currentValue;
      if (this.calendar && value) {
        this.calendar.activeDate = value.start;
        this.calendar.updateTodaysDate();
      }
    }
  }

  get fc() {
    return this.pickerForm.controls;
  }

  init() {
    if (this.selectedRangeValue) {
      this.pickerForm.patchValue({
        dueDate: this.selectedRangeValue.end,
        startDate: this.selectedRangeValue.start,
      });
    }
    this.setSelection(this.originalSelection);
  }

  setSelection(mode: CalendarPickerDatetimeSelections) {
    this.activeSelection = mode;
    this.focusedInput.dueDate =
      mode === CalendarPickerDatetimeSelections.DueDate;
    this.focusedInput.startDate =
      mode === CalendarPickerDatetimeSelections.StartDate;
  }

  selectedChange(m: Date) {
    const now = moment(normalizeTime(new Date()));
    m = moment(m).set({ hours: now.hours(), minutes: now.minutes() }).toDate();

    if (!this.selectedRangeValue?.start || this.selectedRangeValue?.end) {
      this.selectedRangeValue = new DateRange<Date>(m, null);
      this.setSelection(CalendarPickerDatetimeSelections.DueDate);
    } else {
      this.setSelection(CalendarPickerDatetimeSelections.StartDate);
      let start = this.selectedRangeValue.start;
      let end = m;
      if (end < start) {
        let temp = end;
        end = start;
        start = temp;
      }
      end = moment(end).add(1, 'hours').toDate();
      this.selectedRangeValue = new DateRange<Date>(start, end);
    }
    this.pickerForm.patchValue({
      dueDate: this.selectedRangeValue.end,
      startDate: this.selectedRangeValue.start,
    });
    this.selectedRangeValueChange.emit(this.selectedRangeValue);
  }

  onSelectQuickOption(date: Date) {
    switch (this.activeSelection) {
      case CalendarPickerDatetimeSelections.DueDate:
        this.pickerForm.patchValue({ dueDate: date });
        this.setSelection(CalendarPickerDatetimeSelections.StartDate);
        break;
      case CalendarPickerDatetimeSelections.StartDate:
        this.pickerForm.patchValue({ startDate: date });
        this.setSelection(CalendarPickerDatetimeSelections.DueDate);
        break;
    }
  }

  onStartDateFocus() {
    this.setSelection(CalendarPickerDatetimeSelections.StartDate);
  }

  onDueDateFocus() {
    this.setSelection(CalendarPickerDatetimeSelections.DueDate);
  }
}
