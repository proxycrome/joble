import { NgModule } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { CreateMeetingComponent } from './create-meeting.component';
import { PpComponentsModule } from '../../../pp-components/pp-components.module';
import { SharedModule } from 'src/app/suite/features/shared/shared.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ClipboardModule } from '@angular/cdk/clipboard';
import { NgMaterialModule } from 'src/app/ng-material/ng-material.module';
import { CalendarModule, DateAdapter } from 'angular-calendar';
import { EffectsModule } from '@ngrx/effects';
import { SchedulerModule } from 'angular-calendar-scheduler';
import { ScheduleEffects } from '@effects/schedule.effects';
import { TodoEffects } from '@effects/todo.effects';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';

const components = [CreateMeetingComponent];

@NgModule({
  declarations: components,
  exports: components,
  imports: [
    CommonModule,
    // PpComponentsModule,
    SharedModule,
    FormsModule,
    ReactiveFormsModule,
    NgOptimizedImage,
    ClipboardModule,
    NgMaterialModule,
    EffectsModule.forFeature([ScheduleEffects, TodoEffects]),
    CalendarModule.forRoot({
      provide: DateAdapter,
      useFactory: adapterFactory,
    }),
    SchedulerModule.forRoot({
      locale: 'en',
      headerDateFormat: 'daysRange',
      logEnabled: true,
    }),
  ],
})
export class CreateMeetingModule {}
