import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardComponent } from './dashboard/dashboard.component';
import { NgMaterialModule } from 'src/app/ng-material/ng-material.module';
import { FormElementsModule } from '../../form-elements/form-elements.module';
import { SharedPipeModule } from '../../../pipes/shared-pipe.module';
import { FormsModule } from '@angular/forms';
import { CalendarModule, DateAdapter } from 'angular-calendar';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import { MeetingEventComponent } from './components/meeting-event/meeting-event.component';
import { TodoEventComponent } from './components/todo-event/todo-event.component';
import { CreateMeetingModule } from 'src/app/suite/features/product-packages/features/jobble-calendar/modals/create-meeting/create-meeting.module';
import { MeetingDetailsModule } from 'src/app/suite/features/product-packages/features/jobble-calendar/modals/meeting-details/meeting-details.module';
import { EffectsModule } from '@ngrx/effects';
import { TodoEffects } from '@effects/todo.effects';
import { NewMeetingEventComponent } from './components/new-meeting-event/new-meeting-event.component';
import { ScheduleEffects } from '@effects/schedule.effects';
import { TriggerEffects } from '@effects/trigger.effects';
const exports = [DashboardComponent];

@NgModule({
  declarations: [
    ...exports,
    MeetingEventComponent,
    TodoEventComponent,
    NewMeetingEventComponent,
  ],
  exports,
  imports: [
    CommonModule,
    NgMaterialModule,
    FormsModule,
    FormElementsModule,
    SharedPipeModule,
    CalendarModule.forRoot({
      provide: DateAdapter,
      useFactory: adapterFactory,
    }),
    CreateMeetingModule,
    MeetingDetailsModule,
    EffectsModule.forFeature([ScheduleEffects, TodoEffects, TriggerEffects]),
  ],
})
export class RightSidebarCalendarModule {}
