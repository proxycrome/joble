import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { JobProjectComponent } from './features/job-project/job-project.component';
import { JobLogComponent } from './features/job-log/job-log.component';
import { NotFoundPageComponent } from '../not-found-page/not-found-page.component';
import { JobNotificationComponent } from './features/job-notification/job-notification.component';
import { AiAgentRoutes } from './features/ai-agents/ai-agent.routes';

const routes: Routes = [
  { path: '', redirectTo: 'project', pathMatch: 'full' },
  {
    path: '',
    component: JobLogComponent,
    children: [
      {
        path: 'log',
        loadChildren: () =>
          import('./features/job-log/job-log.module').then(
            (m) => m.JobLogModule
          ),
      },
    ],
  },
  {
    path: '',
    component: JobNotificationComponent,
    children: [
      {
        path: 'notification',
        loadChildren: () =>
          import('./features/job-notification/job-notification.module').then(
            (m) => m.JobNotificationModule
          ),
      },
    ],
  },
  {
    path: '',
    component: JobProjectComponent,
    children: [
      {
        path: 'project',
        loadChildren: () =>
          import('./features/job-project/job-project.module').then(
            (m) => m.JobProjectModule
          ),
      },
    ],
  },
  {
    path: 'old-calendar',
    loadChildren: () =>
      import('./features/job-calendar/job-calendar.module').then(
        (m) => m.JobCalendarModule
      ),
  },
  // {
  //   path: "join-meeting/:meetingId",
  //   loadChildren: () =>
  //     import("./features/join-meeting/join-meeting.module").then(
  //       (m) => m.JoinMeetingModule
  //     ),
  // },
  // {
  //   path: "chat",
  //   loadChildren: () =>
  //     import("./features/job-chat/chat.module").then((m) => m.ChatModule),
  // },
  {
    path: 'calendar',
    loadChildren: () =>
      import('./features/jobble-calendar/jobble-calendar.module').then(
        (m) => m.JobbleCalendarModule
      ),
  },
  {
    path: 'jobchat',
    loadChildren: () =>
      import('./features/chat/jobchat.module').then((m) => m.JobchatModule),
  },
  {
    path: 'ai-agents',
    loadComponent: () =>
      import('./features/ai-agents/ai-agents.component').then(
        (m) => m.AiAgentsComponent
      ),
    children: AiAgentRoutes,
  },
  { path: '**', redirectTo: 'not-found', pathMatch: 'full' },
  { path: 'not-found', component: NotFoundPageComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProductPackagesRoutingModule {}
