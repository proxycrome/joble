import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Inject,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { FieldConfig } from '../../../models/form/field-config';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
  DateAdapter,
  MAT_DATE_FORMATS,
  MAT_DATE_LOCALE,
  MatNativeDateModule,
} from '@angular/material/core';
import moment, { isMoment, Moment } from 'moment';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import {
  MAT_MOMENT_DATE_ADAPTER_OPTIONS,
  MomentDateAdapter,
} from '@angular/material-moment-adapter';
import { debounceTime, Subject } from 'rxjs';

class CUSTOM_DATE_FORMAT {
  constructor() {}

  get display() {
    return {
      dateInput: 'DD/MM/YYYY',
      monthYearLabel: 'MM YYYY',
      dateA11yLabel: 'DD/MM/YYYY',
      monthYearA11yLabel: 'MM YYYY',
    };
  }

  get parse() {
    return {
      dateInput: 'DD/MM/YYYY',
    };
  }
}

@Component({
  selector: 'app-date-range-picker',
  templateUrl: './date-range-picker.component.html',
  styleUrls: ['./date-range-picker.component.scss'],
  providers: [
    {
      provide: DateAdapter,
      useClass: MomentDateAdapter,
      deps: [MAT_DATE_LOCALE, MAT_MOMENT_DATE_ADAPTER_OPTIONS],
    },
    { provide: MAT_DATE_FORMATS, useClass: CUSTOM_DATE_FORMAT },
  ],
  standalone: true,
  imports: [
    MatDatepickerModule,
    MatNativeDateModule,
    MatFormFieldModule,
    ReactiveFormsModule,
  ],
})
export class DateRangePickerComponent implements OnChanges {
  @Input() placeholder!: string;
  @Output() fieldValue = new EventEmitter();
  @Input() config: FieldConfig = {};
  @Input() startDate!: Date;
  @Input() endDate!: Date;
  @Input() minDate?: Date = moment().add(-10, 'years').toDate();
  @Input() maxDate?: Date = moment().add(10, 'years').toDate();

  update$ = new Subject<void>();

  public rangeForm = new FormGroup({
    start: new FormControl<Date | Moment | null>(null),
    end: new FormControl<Date | Moment | null>(null),
  });

  constructor(
    @Inject(MAT_DATE_FORMATS) private configFormat: CUSTOM_DATE_FORMAT,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.rangeForm.patchValue({
      start: new Date(this.startDate),
      end: new Date(this.endDate),
    });

    this.rangeForm.valueChanges.subscribe((value) => {
      let start = isMoment(value.start) ? value.start.toDate() : value.start;
      let end = isMoment(value.end) ? value.end.toDate() : value.end;

      this.fieldValue.emit({
        startDate: start,
        endDate: end,
      });
    });

    this.update$.pipe(debounceTime(500)).subscribe(() => {
      const data = this.rangeForm.value;
      let start = isMoment(data.start) ? data.start.toDate() : data.start;
      let end = isMoment(data.end) ? data.end.toDate() : data.end;

      console.log({ start: this.startDate, end: this.endDate });
      if (start !== this.startDate && end !== this.endDate) {
        this.rangeForm.patchValue({ start: this.startDate, end: this.endDate });
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['startDate'] || changes['endDate']) {
      this.update$.next();
      this.cdr.detectChanges();
    }
  }
}
