import { Component, forwardRef, Input, OnInit } from '@angular/core';
import {
  AbstractControl,
  ControlContainer,
  FormGroup,
  FormControl,
  FormGroupDirective,
  ReactiveFormsModule,
  ValidatorFn,
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
} from '@angular/forms';
import {
  CountryISO,
  NgxIntlTelInputModule,
  SearchCountryField,
} from 'ngx-intl-tel-input';
import { RAW_TIME_ZONES } from '../../../constants/raw-timezones.constant';

const TelValidator: ValidatorFn = (
  control: AbstractControl<Telephone | null>
) => {
  const value = control.value;
  if (!value) {
    return null;
  }

  if (!value.countryCode) {
    return { requiredCountryCode: true };
  }

  if (value.number.length < 8) {
    return { invalidPhoneNumber: true };
  }
  return null;
};

interface Telephone {
  number: string;
  internationalNumber: string;
  nationalNumber: string;
  e164Number: string;
  countryCode: string;
  dialCode: string;
}

@Component({
  selector: 'app-form-tel-input',
  standalone: true,
  imports: [NgxIntlTelInputModule, ReactiveFormsModule],
  templateUrl: './form-tel-input.component.html',
  styleUrls: ['./form-tel-input.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FormTelInputComponent),
      multi: true,
    },
  ],
})
export class FormTelInputComponent implements OnInit, ControlValueAccessor {
  @Input() preferredCountries: CountryISO[] = [];
  @Input() isRequired = true;
  @Input() enablePlaceholder = true;
  @Input() showSearchCountryFlag = true;
  @Input() showFlag = true;
  @Input() public inputID = `tel-${Date.now()}${Math.round(
    Math.random() * 1e5
  )}`;

  public searchCountryField = [
    SearchCountryField.Iso2,
    SearchCountryField.Name,
  ];

  public selectedCountryISO!: CountryISO;
  public inputControl = new FormControl<Telephone | null>(null);

  private _onChange: any;
  private _onTouched: any;

  constructor() {}

  writeValue(value: any): void {
    this.inputControl.patchValue(value);
  }

  registerOnChange(fn: any): void {
    this._onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this._onTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    if (isDisabled) this.inputControl.disable();
    else this.inputControl.enable();
  }

  ngOnInit() {
    if (this.isRequired) {
      this.inputControl.setValidators([TelValidator]);
      this.inputControl.updateValueAndValidity();
    }
    const timezone = (
      Intl.DateTimeFormat().resolvedOptions().timeZone ?? ''
    ).toLowerCase();
    const rawTimezone = RAW_TIME_ZONES.find(
      (d) => d.name.toLowerCase() === timezone
    );

    if (rawTimezone) {
      const countryISO: any = rawTimezone?.countryCode.toLowerCase() as any;
      if (Object.values(CountryISO).includes(countryISO)) {
        this.selectedCountryISO = countryISO;
      }
    }
    this.inputControl.valueChanges.subscribe((value) => {
      const normalizedValue = value || ({} as any);

      if (this._onChange) {
        const number =
          (this.isRequired
            ? normalizedValue.internationalNumber
            : normalizedValue.internationalNumber || normalizedValue.number) ||
          '';
        this._onChange(number.split(' ').join(''));
      }
    });

    this.inputControl.statusChanges.subscribe(() => {
      if (this._onTouched && this.inputControl.touched) this._onTouched(true);
    });
  }
}
