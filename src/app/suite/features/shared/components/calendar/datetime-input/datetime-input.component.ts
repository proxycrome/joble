import {
  Component,
  EventEmitter,
  Output,
  Input,
  OnInit,
  ViewChild,
  ElementRef,
  OnChanges,
  SimpleChanges,
  AfterViewInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TimePickerComponent } from '../time-picker/time-picker.component';
import { FormControl } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { environment } from 'src/environments/environments';
import { CalendarPickerFromNowPipe } from '../pipes/calendar-picker-from-now.pipe';
import moment from 'moment';
import {
  MatDatepickerInputEvent,
  MatDatepickerModule,
} from '@angular/material/datepicker';

@Component({
  selector: 'app-datetime-input',
  standalone: true,
  imports: [
    CommonModule,
    TimePickerComponent,
    CalendarPickerFromNowPipe,
    MatDatepickerModule,
  ],
  templateUrl: './datetime-input.component.html',
  styleUrls: ['./datetime-input.component.scss'],
})
export class DatetimeInputComponent
  implements AfterViewInit, OnInit, OnChanges
{
  @Output() timeChange = new EventEmitter<any>();
  @Output() focus = new EventEmitter<void>();
  @Input() dateSelected!: Date | null;
  @Input() placeHolder = '';
  @Input() dateControl = new FormControl<Date | null>(null);
  @Input() active = false;
  @ViewChild('input', { static: false }) input?: ElementRef<HTMLInputElement>;

  public iconAssets = environment.assetsIconsBaseUrl;
  public showTimePicker: boolean = false;
  public date: any = '';
  public isFocused = false;
  private unsubscriber = new Subject<void>();

  constructor() {}

  ngAfterViewInit(): void {
    // this.focusInput();
  }

  ngOnChanges(changes: SimpleChanges): void {
    const active = changes['active'];
    if (active) {
      if (active.currentValue) {
        this.focusInput();
      } else {
        this.isFocused = false;
      }
    }
  }

  ngOnInit(): void {
    this.dateControl.valueChanges
      .pipe(takeUntil(this.unsubscriber))
      .subscribe((date) => {
        this.dateSelected = date;
      });
  }

  focusInput() {
    this.isFocused = true;
    this.input?.nativeElement.focus();
  }

  onTimeChange(time: Date) {
    if (this.dateSelected) {
      const datetime = moment(time);
      const date = moment(this.dateSelected).set({
        hours: datetime.hours(),
        minutes: datetime.minutes(),
        seconds: 0,
      });
      this.dateControl.patchValue(date.toDate());
    }
  }

  toggleTimePicker() {
    this.showTimePicker = !this.showTimePicker;
  }

  onEnterPress(event: any) {
    const value = event.target.value.trim();
    if (value) {
      this.dateSelected = value;
      event.target.value = '';
      this.date = '';
    }
  }

  clearInput() {
    this.dateSelected = null;
    this.dateControl.reset(null);
  }

  onFocus() {
    this.isFocused = true;
    this.focus.emit();
    this.focusInput();
  }

  onBlur() {
    this.isFocused = false;
  }

  onDateChange(event: MatDatepickerInputEvent<any, any>) {
    const value = event.value;

    if (value) {
      const date = moment(value).startOf('day');
      if (this.dateSelected) {
        date.set({
          hours: this.dateSelected.getHours(),
          minutes: this.dateSelected.getMinutes(),
        });
      }
      this.dateControl.patchValue(date.toDate());
    }
  }
}
