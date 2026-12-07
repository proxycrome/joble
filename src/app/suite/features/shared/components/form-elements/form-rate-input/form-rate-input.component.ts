import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnChanges, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { environment } from 'src/environments/environments';
import { FieldConfig } from '../../../models/form/field-config';

@Component({
  selector: 'form-rate-input',
  templateUrl: './form-rate-input.component.html',
  styleUrls: ['./form-rate-input.component.scss']
})
export class FormRateInputComponent {
  @ViewChild('inputField') inputField: ElementRef = new ElementRef({});
  @Input() config: FieldConfig = {};
  @Input() groupLabel: string = '';
  @Input() isGrouped: Boolean = false;
  @Input() isEven: Boolean = false;
  @Input() amountFrequency: string = '';

  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  myInput: FormControl = new FormControl;

  @Output() currencyName = new EventEmitter();
  @Output() interval = new EventEmitter();
  @Output() fieldValue = new EventEmitter();

  selectedOption: any = {};
  showCurrencyOptions = false;
  showIntervalOptions = false;

  currencies = [
    { name: 'dollar', path: 'Dollar.png'},
    { name: 'yen', path: 'Yen.png'},
    { name: 'pound', path: 'Pound.png'},
    { name: 'franc', path: 'Franc.png'},
  ];

  intervals = [
    'Hourly',
    'Daily',
    'Weekly',
    'Monthly',
  ]

  selectedCurrency = this.currencies[0].path;
  selectedInterval = this.intervals[0];

  constructor() {}

  ngOnInit() {

  }
  
  ngAfterViewInit(): void {
    let { disabled, validation, value } = this.config;
     console.log(disabled, validation, value)
    this.myInput = new FormControl({ disabled, value }, validation);

    this.exportCurrency(this.currencies[0].name)
    this.exportInterval();
    this.exportValue();
   }

   ngOnChanges() {
    this.myInput.patchValue(this.config.value)

    if (this.amountFrequency) {
      if (this.intervals.includes(this.amountFrequency)) {
        this.selectedInterval = this.amountFrequency
        this.exportInterval()
      }
    }
  }

  exportValue() {    
    if(Number(this.myInput.value) < 0) this.myInput.setValue(0)
    this.fieldValue.emit(this.myInput.value)
  }

  exportCurrency(value: string) {
    this.currencyName.emit(value)
  }

  exportInterval() {
    this.interval.emit(this.selectedInterval)
  }

  toggleCurrencySelect() {
    this.showCurrencyOptions = !this.showCurrencyOptions;
  }

  toggleIntervalSelect() {
    this.showIntervalOptions = !this.showIntervalOptions;
  }

  closeAll() {
    this.showCurrencyOptions = false;
    this.showIntervalOptions = false;
  }
}
