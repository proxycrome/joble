import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { JobbleCalendarComponent } from './jobble-calendar.component';
import { CalendarDashboardComponent } from './pages/calendar-dashboard/calendar-dashboard.component';
import { TeamCalendarComponent } from '../job-calendar/pages/team-calendar/team-calendar.component';
import { EditScheduleSettingsComponent } from '../job-calendar/components/edit-schedule-settings/edit-schedule-settings.component';
import { ScheduleSettingsComponent } from '../job-calendar/components/schedule-settings/schedule-settings.component';
import { CreateGroupMeetingComponent } from '../job-calendar/pages/create-group-meeting/create-group-meeting.component';
import { CreateOneOnOneMeetingComponent } from '../job-calendar/pages/create-one-on-one-meeting/create-one-on-one-meeting.component';
import { CreateRoundRobinMeetingComponent } from '../job-calendar/pages/create-round-robin-meeting/create-round-robin-meeting.component';
import { CreateScheduleComponent } from '../job-calendar/pages/create-schedule/create-schedule.component';
import { ExternalMeetingDashboardPageComponent } from '../job-calendar/pages/external-meeting-dashboard-page/external-meeting-dashboard-page.component';
import { MeetingsPageComponent } from '../job-calendar/pages/meetings-page/meetings-page.component';
import { TeamMateSchedulePageComponent } from '../job-calendar/pages/team-mate-schedule-page/team-mate-schedule-page.component';
import { CreateMeetingComponent } from './modals/create-meeting/create-meeting.component';
import { EditMeetingComponent } from './modals/edit-meeting/edit-meeting.component';
import { MeetingReportComponent } from './pages/meeting-report/meeting-report.component';
import { SummaryComponent } from './pages/meeting-report/children/summary/summary.component';
import { AnalyticsComponent } from './pages/meeting-report/children/analytics/analytics.component';
import { NewMeetingComponent } from './pages/new-meeting/new-meeting.component';
import { MeetingAgendaPageComponent } from '../meeting-agenda/meeting-agenda-page/meeting-agenda-page.component';

const routes: Routes = [
  { 
    path: '', component: JobbleCalendarComponent, 

    children: [
      {
        path: '', redirectTo: 'dashboard', pathMatch: 'full'
      },
      {
        path: 'dashboard', component: CalendarDashboardComponent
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
        component: NewMeetingComponent,
        data: { title: 'Edit' }
      },
      // {
      //   path: 'edit-meeting/:id',
      //   component: EditMeetingComponent,
      // },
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
        path: 'new-meeting',
        component: NewMeetingComponent,
        data: { title: 'Create' }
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
      {
        path: 'meeting-agenda/:id',
        component: MeetingAgendaPageComponent,
      },
      {
        path: 'report/:id',
        component: MeetingReportComponent,
        children: [
          {
            path: '',
            redirectTo: 'summary',
            pathMatch: 'full'
          },
          {
            path: 'summary',
            component: SummaryComponent
          },
          {
            path: 'analytics',
            component: AnalyticsComponent
          },
        ]
      },
      { path: '**', redirectTo: '' },
    ],
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class JobbleCalendarRoutingModule { }
