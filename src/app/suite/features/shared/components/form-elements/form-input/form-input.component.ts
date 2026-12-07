import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  AfterContentInit,
} from '@angular/core';
import { FieldConfig } from '../../../models/form/field-config';
import { FormControl, Validators } from '@angular/forms';
import { minWordsValidator } from '../../../../../../utils/min-words.validator';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'form-input',
  templateUrl: './form-input.component.html',
  styleUrls: ['./form-input.component.scss'],
})
export class FormInputComponent implements OnChanges, AfterContentInit {
  @Input() config: FieldConfig = {};
  @Input() groupLabel: string = '';
  @Input() isGrouped: Boolean = false;
  @Input() isEven: Boolean = false;
  @Input() small: Boolean = false;
  @Input() isTodo: Boolean = false;
  @Input() inputWidth: string = '100%';
  @Input() inputHeight: string = '100%';
  @Input() isCustomForm: boolean = false;
  @Input() isMeetingForm: boolean = false;
  @Input() id!: number;

  @Output() fieldValue = new EventEmitter();
  @Output() formValue = new EventEmitter();
  @Output() fieldFiles = new EventEmitter();
  @Output() fieldIDValue = new EventEmitter();

  myInput: FormControl = new FormControl();

  constructor(private toastr: ToastrService) {}

  ngAfterContentInit() {
    let { disabled, validation, value, minWords } = this.config;
    const validators = validation || [];
    if (minWords) {
      validators.push(minWordsValidator(Number(minWords.split(' ')[0])));
    }
    // this.myInput = new FormControl({ disabled, value }, validation);
    if (disabled) this.myInput.disable();
    this.myInput.patchValue(value);
    this.myInput.addValidators(validators);
    this.myInput.updateValueAndValidity();
    this.exportValue();
    this.updateFormField();
    if (this.config.value) {
      this.myInput.patchValue(this.config.value);
      return;
    }
  }

  ngOnChanges() {
    this.myInput.patchValue(this.config.value);
  }

  exportValue() {
    this.fieldValue.emit(this.myInput.value);
  }

  sendValue() {
    if (this.config.minWords && this.myInput.value?.length > 0) {
      this.minWordValidation();
      return;
    }
  }

  minWordValidation() {
    const wordCount = this.myInput.value.trim().split(/\s+/).length;
    if (wordCount < Number((this.config.minWords || '0').split(' ')[0])) {
      this.toastr.warning('You have not entered up to 5 words');
    } else {
      this.formValue.emit(this.myInput.value);
    }
  }

  exportCustomFormID() {
    this.fieldIDValue.emit(this.id);
  }

  exportFiles(files: any) {
    setTimeout(() => {
      this.fieldFiles.emit(files);
    }, 1000);
  }

  updateFormField() {
    if (this.isCustomForm && this.id == 1) {
      this.myInput.patchValue('Option 1');
      return;
    }

    if (this.isCustomForm && this.id > 1) {
      this.myInput.patchValue(``);
      return;
    }

    this.myInput.patchValue('');
  }
}
