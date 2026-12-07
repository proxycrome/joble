import { Component, EventEmitter, Input, Output, SimpleChanges, ViewChild, ViewEncapsulation } from '@angular/core';
import { MatNativeDateModule } from '@angular/material/core';
import { DateRange, MatCalendar, MatDatepickerModule } from '@angular/material/datepicker';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { DatetimeInputComponent } from '../datetime-input/datetime-input.component';
import { QuickDateOptionsComponent } from '../quick-date-options/quick-date-options.component';
import { FormGroup, FormControl } from '@angular/forms';
import moment from 'moment';
import { CalendarPickerDatetimeSelections } from '../models';
import { normalizeTime } from '../utils';

@Component({
  selector: 'app-calendar-picker-single',
  standalone: true,
  imports: [
    DatetimeInputComponent,
    MatMenuModule,
    MatDatepickerModule,
    MatNativeDateModule,
    QuickDateOptionsComponent,
  ],
  templateUrl: './calendar-picker-single.component.html',
  styleUrls: ['./calendar-picker-single.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class CalendarPickerSingleComponent {
  @Input() public selectedValue:
    | Date
    | undefined
    | null;
  @Input() public activeSelection = CalendarPickerDatetimeSelections.StartDate;
  @Input() public width: string = 'auto';
  @Output() selectedValueChange = new EventEmitter<
    Date | undefined | null
  >();
  @ViewChild(MatCalendar) calendar?: MatCalendar<Date>;
  @ViewChild(MatMenuTrigger) picker!: MatMenuTrigger;

  public pickerForm = new FormGroup({
    startDate: new FormControl(new Date()),
  });
  public CalendarPickerDatetimeSelections = CalendarPickerDatetimeSelections;
  public originalSelection!: CalendarPickerDatetimeSelections;
  public focusedInput = {
    startDate: false,
  };
  constructor() { }

  ngAfterViewInit(): void {
    this.picker.menuOpened.subscribe(() => {
      this.init();
    });
  }

  ngOnInit(): void {
    this.pickerForm.valueChanges.subscribe(({ startDate }) => {
      // this.selectedValue = new DateRange(startDate);
      this.selectedValueChange.emit(startDate);
      this.calendar?.updateTodaysDate();
    });
    this.originalSelection = this.activeSelection;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedValue']) {
      const value = changes['selectedValue'].currentValue;
      if (this.calendar && value) {
        this.calendar.activeDate = moment(value).toDate();
        this.calendar.updateTodaysDate();
      }
    }
  }

  get fc() {
    return this.pickerForm.controls;
  }

  init() {
    if (this.selectedValue) {
      this.pickerForm.patchValue({
        startDate: this.selectedValue,
      });
    }
    this.setSelection(this.originalSelection);
  }

  setSelection(mode: CalendarPickerDatetimeSelections) {
    this.activeSelection = mode;
    this.focusedInput.startDate =
      mode === CalendarPickerDatetimeSelections.StartDate;
  }

  selectedChange(m: Date) {
    const now = moment(normalizeTime(new Date()));
    m = moment(m).set({ hours: now.hours(), minutes: now.minutes() }).toDate();

    this.selectedValue = new Date(m + 'Z');
    this.pickerForm.patchValue({
      startDate: this.selectedValue,
    });

    console.log(this.selectedValue);
    this.selectedValueChange.emit(this.selectedValue);
  }

  onSelectQuickOption(date: Date) {
    this.pickerForm.patchValue({ startDate: date });
    // this.setSelection(CalendarPickerDatetimeSelections.StartDate);
  }

  onStartDateFocus() {
    this.setSelection(CalendarPickerDatetimeSelections.StartDate);
  }
}
