import { ClipboardModule } from '@angular/cdk/clipboard';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { LOCALE_ID, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatNativeDateModule, MAT_DATE_LOCALE } from '@angular/material/core';
import { CalendarModule, DateAdapter, MOMENT } from 'angular-calendar';
import { SchedulerModule } from 'angular-calendar-scheduler';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import * as moment from 'moment';
import { SharedModule } from '../../../shared/shared.module';
import { PpComponentsModule } from '../pp-components/pp-components.module';
import { CalendarViewSelectionComponent } from './components/calendar-view-selection/calendar-view-selection.component';
import {
  CalendarViewComponent,
  CalendarViewCustomCellTemplateDirective,
  CalendarViewCustomViewTemplateDirective,
} from './components/calendar-view/calendar-view.component';
import { HorizontalCalendarComponent } from './components/horizontal-calendar/horizontal-calendar.component';
import { MeetingSelectionComponent } from './components/modal/meeting-selection/meeting-selection.component';
// import { SuccessfulMeetingCreationComponent } from './components/modal/successful-meeting-creation/successful-meeting-creation.component';
import { SuccessfulScheduleCreationComponent } from './components/modal/successful-schedule-creation/successful-schedule-creation.component';
import { ScheduleViewComponent } from './components/schedule-view/schedule-view.component';
import { TodosCalendarViewComponent } from './components/todos-calendar-view/todos-calendar-view.component';
import { UserMeetingsComponent } from './components/user-meetings/user-meetings.component';
import { JobCalendarRoutingModule } from './job-calendar-routing.module';
import { JobCalendarLayoutTopbarComponent } from './layouts/job-calendar-layout/job-calendar-layout-topbar/job-calendar-layout-topbar.component';
import { JobCalendarLayoutComponent } from './layouts/job-calendar-layout/job-calendar-layout.component';
import { AddExternalMeetingComponent } from './pages/add-external-meeting/add-external-meeting.component';
import { CreateMeetingComponent } from './pages/create-meeting/create-meeting.component';
import { CreateScheduleComponent } from './pages/create-schedule/create-schedule.component';
import { JobCalendarPageComponent } from './pages/job-calendar-page/job-calendar-page.component';
import { MeetingsPageComponent } from './pages/meetings-page/meetings-page.component';
import { TeamCalendarComponent } from './pages/team-calendar/team-calendar.component';
import { TeamMateSchedulePageComponent } from './pages/team-mate-schedule-page/team-mate-schedule-page.component';
import { DurationPipe } from './pipes/duration.pipe';
import {
  FormgroupFromFormarrayPipe,
  TimesFormArray,
} from './pipes/formgroup-from-formarray.pipe';
import { GetFormErrorPipe } from './pipes/get-form-error.pipe';
import { EditMeetingComponent } from './pages/edit-meeting/edit-meeting.component';
import { ExternalMeetingDashboardPageComponent } from './pages/external-meeting-dashboard-page/external-meeting-dashboard-page.component';
import { ExternalMeetingCardComponent } from './components/external-meeting-card/external-meeting-card.component';
import { ExternalMeetingListPageComponent } from './pages/external-meeting-list-page/external-meeting-list-page.component';
import { CreateOneOnOneMeetingComponent } from './pages/create-one-on-one-meeting/create-one-on-one-meeting.component';
import { CreateGroupMeetingComponent } from './pages/create-group-meeting/create-group-meeting.component';
import { CreateRoundRobinMeetingComponent } from './pages/create-round-robin-meeting/create-round-robin-meeting.component';
import { CalenderViewComponent } from './components/calender-view/calender-view.component';
import { NgMaterialModule } from 'src/app/ng-material/ng-material.module';
import { ScheduleSettingsComponent } from './components/schedule-settings/schedule-settings.component';
import { EditScheduleSettingsComponent } from './components/edit-schedule-settings/edit-schedule-settings.component';
import { TodoDetailsComponent } from './pages/todo-details/todo-details.component';
import { AddCalendarMeetingComponent } from './components/add-calendar-meeting/add-calendar-meeting.component';
import { ExternalCalendarComponent } from './pages/external-calendar/external-calendar.component';
import { EffectsModule } from '@ngrx/effects';
import { ScheduleEffects } from '@effects/schedule.effects';
import { TodoEffects } from '@effects/todo.effects';
@NgModule({
  declarations: [
    JobCalendarPageComponent,
    JobCalendarLayoutComponent,
    // JobCalendarLayoutTopbarComponent,
    CreateMeetingComponent,
    HorizontalCalendarComponent,
    CreateScheduleComponent,
    FormgroupFromFormarrayPipe,
    // SuccessfulMeetingCreationComponent,
    SuccessfulScheduleCreationComponent,
    AddExternalMeetingComponent,
    DurationPipe,
    TimesFormArray,
    GetFormErrorPipe,
    UserMeetingsComponent,
    MeetingsPageComponent,
    ScheduleViewComponent,
    CalendarViewComponent,
    CalendarViewCustomCellTemplateDirective,
    CalendarViewCustomViewTemplateDirective,
    MeetingSelectionComponent,
    TodosCalendarViewComponent,
    // TeamCalendarComponent,
    // TeamMateSchedulePageComponent,
    CalendarViewSelectionComponent,
    EditMeetingComponent,
    // ExternalMeetingDashboardPageComponent,
    // ExternalMeetingCardComponent,
    // ExternalMeetingListPageComponent,
    // CreateOneOnOneMeetingComponent,
    // CreateGroupMeetingComponent,
    // CreateRoundRobinMeetingComponent,
    CalenderViewComponent,
    // ScheduleSettingsComponent,
    // EditScheduleSettingsComponent,
    AddCalendarMeetingComponent,
    // ExternalCalendarComponent,
  ],
  imports: [
    CommonModule,
    JobCalendarRoutingModule,
    PpComponentsModule,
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
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: 'en-GB' },
    { provide: LOCALE_ID, useValue: 'en-GB' },
    { provide: MOMENT, useValue: moment },
  ],
})
export class JobCalendarModule {}
