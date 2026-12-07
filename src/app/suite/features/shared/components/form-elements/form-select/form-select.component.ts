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
  ViewContainerRef,
} from '@angular/core';
import { FormControl, AbstractControl } from '@angular/forms';
import { environment } from 'src/environments/environments';
import { FieldConfig } from '../../../models/form/field-config';

@Component({
  selector: 'form-select',
  templateUrl: './form-select.component.html',
  styleUrls: ['./form-select.component.scss'],
})

//
export class FormSelectComponent implements OnInit, AfterViewInit, OnChanges {
  // @ViewChild('inputField') inputField: ElementRef = new ElementRef({});
  @Input() config: FieldConfig = {};
  @Input() groupLabel: string = '';
  @Input() isGrouped: Boolean = false;
  @Input() isEven: Boolean = false;
  @Input() isEdit: Boolean = false;
  @Input() canAdd: boolean = false;
  @Input() small: Boolean = false;
  @Input() maxHeight = 15;
  @Input() removeMargin: Boolean = false;
  @Input() readonly = false;

  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  @Output() onAddClick = new EventEmitter();
  @Output() fieldValue = new EventEmitter();
  @Output() fieldKey = new EventEmitter();
  @Output() fieldObject = new EventEmitter();

  selectedOption: any = {};
  showOptions = false;

  @Input() inputControl: FormControl<any> = new FormControl('');

  constructor(private readonly viewContainer: ViewContainerRef) {}

  ngOnInit() {
    console.log(this.viewContainer.element.nativeElement.parentElement);
    if (this.config?.options?.length && !this.isEdit) {
      this.selectedOption = this.config?.options[0];
      this.inputControl.patchValue(this.selectedOption.value);
      this.exportValue(this.selectedOption.value);
      this.setSelectedOption(this.config.value);
      this.updateSelectValue(this.selectedOption);
    }
    if (this.config?.value) {
      this.setSelectedOption(this.config.value);
    }
  }

  ngAfterViewInit(): void {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['config']) {
      if (changes['config'].currentValue.value)
        this.setSelectedOption(changes['config'].currentValue.value);
    }
  }

  setSelectedOption(value: any) {
    let selected = (this.selectedOption = this.config.options?.find(
      (item) => item.value == value || item.key === value
    ));
    if (selected) {
      this.selectedOption = selected;
      this.inputControl.patchValue(this.selectedOption.value);
    }
  }

  exportValue(value: string) {
    this.fieldValue.emit(value);
  }

  updateSelectValue(option: any) {
    this.selectedOption = option;
    this.inputControl.patchValue(option?.value);
    this.exportValue(option?.value);
    this.fieldObject.emit(option);
    if (this.showOptions) {
      this.toggleSelect();
    }
  }

  toggleSelect() {
    this.showOptions = !this.showOptions;
  }

  closeOnly() {
    this.showOptions = false;
  }

  doAdd() {
    this.showOptions = !this.showOptions;
    this.onAddClick.emit(true);
  }
}
