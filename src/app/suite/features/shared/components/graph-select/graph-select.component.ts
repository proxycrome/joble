import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { environment } from 'src/environments/environments';
import { FieldConfig } from '../../models/form/field-config';

@Component({
  selector: 'graph-select',
  templateUrl: './graph-select.component.html',
  styleUrls: ['./graph-select.component.scss']
})
export class GraphSelectComponent {
  @ViewChild('inputField') inputField: ElementRef = new ElementRef({});
  @Input() config: FieldConfig = {};
  @Input() groupLabel: string = '';
  @Input() isGrouped: Boolean = false;
  @Input() isEven: Boolean = false;
  @Input() width: number = 1000;

  iconBaseUrl: string = environment.assetsIconsBaseUrl;

  @Output() fieldValue = new EventEmitter();
  @Output() fieldOption = new EventEmitter();

  selectedOption: any = {};
  showOptions = false;

  inputControl = new FormControl('');

  constructor() {}

  ngOnInit() {
    if (this.config?.options?.length) {
      this.selectedOption = this.config?.options[0];
      this.inputControl.patchValue(this.selectedOption.name)
      this.exportValue(this.selectedOption.value)
    }
  }
  
  ngAfterViewInit(): void {
  }

  exportValue(value: string) {
    this.fieldValue.emit(value)
  }

  updateSelectValue(option: any) {
    this.selectedOption = option;
    this.inputControl.patchValue(option?.name)
    this.exportValue(option?.value);
    this.fieldOption.emit(option);
    this.toggleSelect();
  }

  toggleSelect() {
    this.showOptions = !this.showOptions;
  }

  closeOnly() {
    this.showOptions = false;
  }

}
