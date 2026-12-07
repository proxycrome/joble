import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnChanges, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { environment } from 'src/environments/environments';
import { FieldConfig } from '../../../models/form/field-config';

@Component({
  selector: 'form-amount-only-input',
  templateUrl: './form-amount-only-input.component.html',
  styleUrls: ['./form-amount-only-input.component.scss']
})
export class FormAmountOnlyInputComponent implements OnChanges {
  @ViewChild('inputField') inputField: ElementRef = new ElementRef({});
  @Input() config: FieldConfig = {};
  @Input() groupLabel: string = '';
  @Input() isGrouped: Boolean = false;
  @Input() isEven: Boolean = false;
  @Input() currencySymbol: string = '';

  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  myInput: FormControl = new FormControl;

  @Output() currencyName = new EventEmitter();
  // @Output() interval = new EventEmitter();
  @Output() fieldValue = new EventEmitter();

  selectedOption: any = {};
  showCurrencyOptions = false;
  showIntervalOptions = false;

  currencies = [
    { alias: 'USD', name: 'dollar', path: 'Dollar.png'},
    { alias: 'GBP', name: 'pound', path: 'Pound.png'},
    // { alias: 'YEN', name: 'yen', path: 'Yen.png'},
    // { alias: 'FRN', name: 'franc', path: 'Franc.png'},
  ];

  // intervals = [
  //   'Hourly',
  //   'Daily',
  //   'Weekly',
  //   'Monthly',
  // ]

  selectedCurrency = this.currencies[0].path;
  // selectedInterval = this.intervals[0];

  constructor() {}

  ngOnInit() {

  }
  
  ngAfterViewInit(): void {
    let { disabled, validation, value } = this.config;
     console.log(disabled, validation, value)
    this.myInput = new FormControl({ disabled, value }, validation);

    this.exportCurrency(this.currencies[0].alias)
    // this.exportInterval();
    this.exportValue();
   }

   ngOnChanges() {
    this.myInput.patchValue(this.config.value);

    if (this.currencySymbol) {
      let currencyIndex: number = this.currencies.map(c => c.alias).indexOf(this.currencySymbol)

      if (currencyIndex && currencyIndex < this.currencies.length) {
         console.log('currencyIndex', currencyIndex)
         console.log('currencyIndex', this.currencies[currencyIndex].path)

        this.selectedCurrency = this.currencies[currencyIndex].path;
        this.exportCurrency(this.currencies[currencyIndex].alias)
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

  // exportInterval() {
  //   this.interval.emit(this.selectedInterval)
  // }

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
