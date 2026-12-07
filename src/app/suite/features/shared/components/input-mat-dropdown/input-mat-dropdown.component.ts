import { Component, ElementRef, EventEmitter, Input, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { environment } from 'src/environments/environments';
import { FieldConfig } from '../../models/form/field-config';

@Component({
  selector: 'app-input-mat-dropdown',
  templateUrl: './input-mat-dropdown.component.html',
  styleUrls: ['./input-mat-dropdown.component.scss']
})
export class InputMatDropdownComponent {
  @ViewChild('inputField') inputField: ElementRef = new ElementRef({});
  @Input() config: FieldConfig = {};
  @Input() groupLabel: string = '';
  @Input() isGrouped: Boolean = false;
  @Input() isEven: Boolean = false;
  @Input() isEdit: Boolean = false;
  @Input() canAdd: boolean = false
  @Input() small: Boolean = false;
  @Input() noBottomMargin: Boolean = false;
  @Input() meetDuration!: number;

  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  @Output() onAddClick = new EventEmitter()
  @Output() fieldValue = new EventEmitter();
  @Output() fieldObject = new EventEmitter();
  @Output() objectValue = new EventEmitter();

  selectedOption: any = {};
  showOptions = false;

  inputControl = new FormControl('');
  options!: any;

  constructor() {}

  ngOnInit() {
    if (this.config?.options?.length && !this.isEdit && !this.config?.value) {
      this.selectedOption = (this.config.label?.toLowerCase().includes('end'))
        ? this.config?.options[2] : this.config?.options[0];
      this.options = this.config?.options;
      
      this.inputControl.patchValue(this.selectedOption.value)
      this.exportValue(this.selectedOption.value);
      this.setSelectedOption(this.config.value);
    }
    
    if(this.config?.options?.length && this.config?.value){
      this.options = this.config?.options;
      this.inputControl.patchValue(this.config.value);
      this.exportValue(this.selectedOption?.value);
      this.setSelectedOption(this.config.value);
    }
  }
  
  ngAfterViewInit(): void { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['config']) {
      if (changes['config'].currentValue.value) 
        this.setSelectedOption(changes['config'].currentValue.value)
    }
  }

  setSelectedOption(value: any) {
    let selected = this.selectedOption = this.config.options?.find(item => item.value == value)
    if(selected) {
      this.selectedOption = selected
      this.inputControl.patchValue(this.selectedOption.value)
    }
  }

  exportValue(value: string) {
    this.fieldObject.emit(value);
    if (value) {
      this.objectValue.emit({time: value, duration: this.meetDuration});
    }

    this.fieldValue.emit(value)
  }

  updateSelectValue() {
    this.inputControl.patchValue(this.selectedOption)
    
    this.exportValue(this.selectedOption);
    this.fieldObject.emit(this.selectedOption);
    setTimeout(() => {
      this.closeOnly();
    }, 300);
  }

  toggleSelect() {
    this.showOptions = !this.showOptions;
  }

  closeOnly() {
    this.showOptions = false;
  }

  doAdd() {
    this.showOptions = !this.showOptions
    this.onAddClick.emit(true)
  }

  validateUserEntry(input: any) {
    // Remove leading and trailing spaces
    input = input.target.value.trim();

    // Regular expression to match time in 12-hour clock format
    const timeRegex = /^((1[0-2]|0?[1-9]):([0-5][0-9])([ap]m))|(([1-9]|1[0-2])([0-5][0-9])?)$/i;

    // Regular expression to match "pm" or "am" text (case insensitive)
    const amPmRegex = /^(am|pm)$/i;

    // Check if the input matches the time format or numeric format
    if (timeRegex.test(input)) {
        // If input is in 12-hour clock format, return as it is
        if (input.toLowerCase().indexOf('am') !== -1 || input.toLowerCase().indexOf('pm') !== -1) {
          this.selectedOption = input.toLowerCase();
          this.updateSelectValue();
          return
        }

        // Convert numeric value to the closest time in 12-hour clock format
        let hours, minutes;
        if (input.length < 3) {
            // If input is less than 3 characters, consider it as minutes
            hours = 0;
            minutes = parseInt(input);
        } else {
            // Extract hours and minutes from the input
            hours = Math.floor(parseInt(input) / 100); // Extract hours
            minutes = parseInt(input) % 100; // Extract minutes
        }

        let period = ' am';

        // Adjust hours and determine period (am/pm)
        if (hours >= 12) {
            period = ' pm';
            hours = hours === 12 ? 12 : hours - 12;
        }

        // Format the time
        const formattedTime = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}${period}`;
        this.selectedOption = formattedTime;
        this.updateSelectValue()
        return;
    }
  }

  filterOptions(input: any){
    const options: any = this.config.options?.filter(e => e.value.includes(input.target.value));
    if (options?.length > 0) {
      this.options = options
    }
  }

}
