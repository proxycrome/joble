import { Component, Inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import * as moment from 'moment';
import { takeUntil, debounceTime, Subject } from 'rxjs';

@Component({
  selector: 'custom-frequency',
  templateUrl: './custom-frequency.component.html',
  styleUrls: ['./custom-frequency.component.scss']
})
export class CustomFrequencyComponent {
  customMeetingFrequency!: any;
  private unsubscribe$: Subject<void> = new Subject();
  readonly durationType = [{id: 'Week', value: 'Week'}, {id: 'Month', value: 'Month'}, {id: 'Year', value: 'Year'}];
  readonly durationDays = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  readonly repeatEndTypeNever = 'Never';
  readonly repeatEndTypeOn = 'On';
  readonly repeatEndTypeAfter = 'After';
  private readonly today = moment().toISOString();
  
  customMeetingFreqencyForm = this.formBuilder.group({
    repeatDuration: [1, [Validators.min(1)]],
    repeatDurationType: [this.durationType[0]],
    repeatDays: [[] as string[]],
    repeatEndType: [this.repeatEndTypeNever],
    repeatEndOn: [{ value: this.today, disabled: true }],
    repeatAfter: [{ value: 1, disabled: true }],
  });
  
  constructor(
    private formBuilder: FormBuilder,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialog: MatDialog,
    private dialogref: MatDialogRef<CustomFrequencyComponent>
  ){
    
    
  }

  ngOnInit(): void{
    if(this.data.form){
      this.customMeetingFreqencyForm.patchValue(this.data.form);
      this.customMeetingFrequency = this.data.customMeetingFrequency;
    }
  
    if (this.data.form.repeatEndOn) {
      this.customMeetingFreqencyForm.get('repeatEndOn')?.enable();
      this.customMeetingFreqencyForm.get('repeatEndOn')?.setValue(this.data.form.repeatEndOn);
    }
  
    if (this.data.form.repeatAfter) {
      this.customMeetingFreqencyForm.get('repeatAfter')?.enable();
      this.customMeetingFreqencyForm.get('repeatAfter')?.setValue(this.data.form.repeatAfter);
    }
  }
  
  submitCustomMeetingForm() {
    this.customMeetingFrequency = `Custom - ${this.customMeetingFreqencyForm.value.repeatDuration} ${this.customMeetingFreqencyForm.value.repeatDurationType}`;
    // this.updateFormValue('meetingFrequency', this.customMeetingFrequency);
    this.dialogref.close({customMeetingFrequency: this.customMeetingFrequency, form: this.customMeetingFreqencyForm.value})    
  }
  
  updateFormData(field: string, value: string | number | boolean) {
    this.customMeetingFreqencyForm.get(field)?.enable();
    this.customMeetingFreqencyForm.get(field)?.setValue(value);
  }

  close() {
    this.dialogref.close();
  }

  updateCustomMeetingDay(repeatDay: string) {
    const days = this.repeatDays;

    if (days && days.includes(repeatDay)) {
      const result = days.filter((rec) => rec != repeatDay);
      this.customMeetingFreqencyForm.patchValue({ repeatDays: result });
    } else {
      days.push(repeatDay);
      this.customMeetingFreqencyForm.patchValue({ repeatDays: days });
    }
  }
  
  get repeatDays(): string[] {
    return this.customMeetingFreqencyForm.get('repeatDays')?.value || [];
  }
}
