import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FieldConfig } from '../../../models/form/field-config';
import { FormControl } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'form-textarea',
  templateUrl: './form-textarea.component.html',
  styleUrls: ['./form-textarea.component.scss']
})
export class FormTextareaComponent {
  @Input() config: FieldConfig = {};
  @Input() groupLabel: string = '';
  @Input() isGrouped: Boolean = false;
  @Input() isEven: Boolean = false;
  @Input() rows: number = 6;
  @Input() minWords!: number;

  @Output() fieldValue = new EventEmitter();

  myInput: FormControl = new FormControl;
  
  constructor(private toastr: ToastrService){}
  ngAfterContentInit() {
    let { disabled, validation, value } = this.config;
    this.myInput = new FormControl({ disabled, value }, validation);
    this.exportValue();
  }

  ngOnChanges() {
      this.myInput.patchValue(this.config.value)
  }

  exportValue() {
    if (this.minWords && this.myInput.value?.length > 0) {
      this.minWordValidation();
      return;
    }
    this.fieldValue.emit(this.myInput.value)
  }
  minWordValidation(){
    const wordCount = this.myInput.value.trim().split(/\s+/).length;
    if (wordCount < this.minWords) {
      this.toastr.warning('You have not entered up to 5 words')
    } else {
      this.fieldValue.emit(this.myInput.value)
    }
  }
}