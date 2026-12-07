import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TimeScheduleComponent } from './time-schedule/time-schedule.component';
import { FormElementsModule } from '../form-elements/form-elements.module';
import { TimePickerComponent } from '../calendar/time-picker/time-picker.component';

@NgModule({
  declarations: [TimeScheduleComponent],
  imports: [CommonModule, FormElementsModule, TimePickerComponent],
  exports: [TimeScheduleComponent],
})
export class SchedulerModule {}
