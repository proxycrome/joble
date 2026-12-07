import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/suite/features/shared/shared.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgMaterialModule } from 'src/app/ng-material/ng-material.module';
import { AddCalendarMeetingComponent } from './add-calendar-meeting.component';

@NgModule({
  declarations: [AddCalendarMeetingComponent],
  exports: [AddCalendarMeetingComponent],
  imports: [
    CommonModule,
    FormsModule,
    NgMaterialModule,
    ReactiveFormsModule,
    SharedModule,
  ],
})
export class AddCalendarMeetingModule {}
