import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { JobCalendarLayoutComponent } from './layouts/job-calendar-layout/job-calendar-layout.component';
import { AddExternalMeetingComponent } from './pages/add-external-meeting/add-external-meeting.component';
import { CreateMeetingComponent } from './pages/create-meeting/create-meeting.component';
import { CreateScheduleComponent } from './pages/create-schedule/create-schedule.component';
import { EditMeetingComponent } from './pages/edit-meeting/edit-meeting.component';
import { JobCalendarPageComponent } from './pages/job-calendar-page/job-calendar-page.component';
import { MeetingsPageComponent } from './pages/meetings-page/meetings-page.component';
import { TeamCalendarComponent } from './pages/team-calendar/team-calendar.component';
import { TeamMateSchedulePageComponent } from './pages/team-mate-schedule-page/team-mate-schedule-page.component';
import { ExternalMeetingDashboardPageComponent } from './pages/external-meeting-dashboard-page/external-meeting-dashboard-page.component';
import { CreateOneOnOneMeetingComponent } from './pages/create-one-on-one-meeting/create-one-on-one-meeting.component';
import { CreateGroupMeetingComponent } from './pages/create-group-meeting/create-group-meeting.component';
import { CreateRoundRobinMeetingComponent } from './pages/create-round-robin-meeting/create-round-robin-meeting.component';
import { ScheduleViewComponent } from './components/schedule-view/schedule-view.component';
import { ScheduleSettingsComponent } from './components/schedule-settings/schedule-settings.component';
import { EditScheduleSettingsComponent } from './components/edit-schedule-settings/edit-schedule-settings.component';

const routes: Routes = [
  {
    path: '',
    component: JobCalendarLayoutComponent,
    children: [
      {
        path: '',
        component: JobCalendarPageComponent,
      },
      {
        path: 'team-calendar',
        component: TeamCalendarComponent,
      },
      {
        path: 'schedule',
        component: ScheduleSettingsComponent,
      },
      {
        path: 'team-mate-schedule/:id',
        component: TeamMateSchedulePageComponent,
      },
      {
        path: 'create-meeting',
        component: CreateMeetingComponent,
        data: {
          title: 'Meeting',
          subtitle: `Create an meeting in your schedule like a meeting or interview. Event
          is automatically saved in your schedule`,
          scheduleType: 'Meeting',
        },
      },
      {
        path: 'edit-meeting/:id',
        component: EditMeetingComponent,
      },
      {
        path: 'create-event',
        component: CreateMeetingComponent,
        data: {
          title: 'Event',
          subtitle: `Create an events in your scedule like a meeting or interview. Event
          is automatically saved in your schedule`,
          scheduleType: 'Event',
        },
      },
      {
        path: 'external-meeting',
        component: ExternalMeetingDashboardPageComponent,
      },
      {
        path: 'create-external-meeting',
        children: [
          {
            path: '',
            redirectTo: 'one-on-one',
            pathMatch: 'full'
          },
          {
            path: 'one-on-one',
            component: CreateOneOnOneMeetingComponent,
          },
          {
            path: 'group',
            component: CreateGroupMeetingComponent,
          },
          {
            path: 'round-robin',
            component: CreateRoundRobinMeetingComponent,
          },
        ] ,
      },
      // {
      //   path: 'create-external-meeting',
      //   component: AddExternalMeetingComponent,
      // },
      {
        path: 'create-schedule',
        component: CreateScheduleComponent,
      },
      {
        path: 'edit-schedule',
        component: EditScheduleSettingsComponent,
      },
      {
        path: 'meetings',
        component: MeetingsPageComponent,
      },
      { path: '**', redirectTo: '' },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class JobCalendarRoutingModule {}
