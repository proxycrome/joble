import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { DatePipe, NgFor, NgClass } from '@angular/common';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import moment from 'moment';
import { TIME_BUFFER } from '../constants';
import { normalizeTime } from '../utils';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

const DIGIT_PATTERN = /^(\d{1,4})(am|pm)*?$/i;
const DIGIT_COLON_PATTERN = /^(\d{1,2}):(\d{1,2})(am|pm)*?$/i;

@Component({
  selector: 'app-time-picker',
  standalone: true,
  imports: [NgFor, NgClass, MatMenuModule, DatePipe, ReactiveFormsModule],
  templateUrl: './time-picker.component.html',
  styleUrls: ['./time-picker.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class TimePickerComponent implements OnInit, AfterViewInit, OnChanges {
  @Output() selectedTime = new EventEmitter<Date>();
  @Input() time?: Date | string;
  @ViewChild(MatMenuTrigger) menu!: MatMenuTrigger;
  @ViewChild('timeInput', { static: false })
  timeInput!: ElementRef<HTMLInputElement>;
  public timeControl = new FormControl();
  public timeSlots: Date[] = [];
  public activeTime = new Date();
  public blurTimeout: any;

  constructor() {}

  ngOnChanges(changes: SimpleChanges): void {
    this.setTime();
  }

  ngAfterViewInit(): void {
    this.menu.menuOpened.subscribe(() => {
      setTimeout(() => {
        this.scrollToTime();
        this.setInput();
      }, 10);
    });
  }

  ngOnInit(): void {
    this.generateTimeSlots();
    this.timeControl.valueChanges.subscribe((value: string) => {
      const result = this.isValidTime(value);
      if (!result) {
        this.timeControl.setErrors({ invalidTime: true });
        return;
      }
      const { hours, minutes } = result;
      const now = moment();
      now.set({ hours, minutes });
      this.activeTime = now.toDate();
      this.scrollToTime();
    });
  }

  generateTimeSlots() {
    this.timeSlots = [];
    const startOfDay = moment().startOf('day');
    for (let i = 0; i < 96; i++) {
      this.timeSlots.push(startOfDay.add(15, 'minutes').toDate());
    }
  }

  getID(time: Date) {
    return `time-picker-${time.getTime()}`;
  }

  selectTime(value: Date) {
    if (this.blurTimeout) clearTimeout(this.blurTimeout);
    this.selectedTime.emit(value);
    this.menu.closeMenu();
  }

  scrollToTime() {
    const date = new Date(this.activeTime);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const today = moment().startOf('day');
    today.set('hours', hours);
    today.set('minutes', minutes);
    let timestamp = today.toDate().getTime();
    if (minutes % TIME_BUFFER !== 0) {
      timestamp = normalizeTime(today.toDate()).getTime();
    }
    const slot = document.querySelector(`#time-picker-${timestamp}`);
    if (slot) {
      slot.scrollIntoView();
    }
  }

  setInput() {
    setTimeout(() => {
      this.timeInput.nativeElement.focus({ preventScroll: false });
      this.timeInput.nativeElement.select();
    }, 10);
  }

  toggle() {
    this.menu.toggleMenu();
  }

  open() {
    this.menu.openMenu();
    this.setInput();
  }

  close() {
    this.menu.closeMenu();
  }

  setTime() {
    if (this.time) {
      const datetime = moment(this.time);
      this.timeControl.patchValue(datetime.format('hh:mmA'));
      this.activeTime = datetime.toDate();
      this.scrollToTime();
    }
  }

  getCurrentTimeMode() {
    return moment().format('a');
  }

  isValidTime(value: string) {
    const result = this.processDigit(value) ?? this.processDigitColon(value);
    if (!result) return false;

    const { hours, minutes } = result;

    if (hours > 24) return false;
    if (minutes > 60) return false;

    return { hours, minutes };
  }

  processDigitColon(value: string) {
    const match = value.match(DIGIT_COLON_PATTERN);
    if (!match) return;

    const mode = match.at(3) ?? this.getCurrentTimeMode();
    const hours = this.normalizeHours(Number(match.at(1) ?? 0), mode);
    const minutes = Number(match.at(2) ?? 0);

    return { hours, minutes };
  }

  processDigit(value: string) {
    const match = value.match(DIGIT_PATTERN);
    if (!match) return;
    const mode = match.at(2) ?? this.getCurrentTimeMode();
    const fullTime = (match.at(1) ?? '').split('');
    const hours = this.normalizeHours(
      Number(fullTime.slice(0, 2).join('')),
      mode
    );
    const minutes = Number(fullTime.slice(2, 4).join(''));
    return { hours, minutes };
  }

  normalizeHours(hours: number, mode: string) {
    let normalized = hours;
    if (mode.toLowerCase() === 'pm' && hours < 12) {
      normalized = hours + 12;
    }
    return normalized;
  }

  updateTime() {
    const value = this.timeControl.value;
    const result = this.isValidTime(value);

    if (!result) {
      if (this.time) {
        const oldTime = moment(this.time);
        this.selectedTime.emit(oldTime.toDate());
      }
      return;
    }

    const { hours, minutes } = result;
    const time = moment();
    time.set({ hours, minutes, seconds: 0 });
    this.selectedTime.emit(time.toDate());
  }

  isActive(time: Date) {
    const currentTime = moment().startOf('day');
    currentTime.set({
      hours: this.activeTime.getHours(),
      minutes: this.activeTime.getMinutes(),
      seconds: 0,
    });
    const timestampA = time.getTime();
    const timestampB = currentTime.toDate().getTime();
    return timestampA === timestampB;
  }

  onEnterKey(event: KeyboardEvent) {
    if (event.key.toLowerCase() === 'enter') {
      this.updateTime();
      this.menu.closeMenu();
    }
  }

  onBlur() {
    this.blurTimeout = setTimeout(() => {
      this.updateTime();
      this.blurTimeout = null;
    }, 100);
  }
}
