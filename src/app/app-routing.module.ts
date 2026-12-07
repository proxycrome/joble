import { NgModule } from '@angular/core';
import { NoPreloading, RouterModule, Routes } from '@angular/router';
import { SuiteComponent } from './suite/suite.component';
import { NotFoundPageComponent } from './suite/features/not-found-page/not-found-page.component';
import { LandingRoutes } from './pages/landing.routes';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'suite',
    pathMatch: 'prefix',
  },
  // {
  //   path: 'booking',
  //   loadChildren: () =>
  //     import('./booking/booking.module').then((m) => m.BookingModule),
  // },
  {
    path: 'replies',
    loadChildren: () =>
      import('./replies/replies.module').then((m) => m.RepliesModule),
  },
  {
    path: 'job-id',
    loadChildren: () =>
      import('./job-id/job-id.module').then((m) => m.JobIdModule),
  },
  // {
  //   path: 'confirm-skills',
  //   title: 'Confirm Skills',
  //   loadComponent: () =>
  //     import('./pages/confirm-skills/confirm-skills.component').then(
  //       (m) => m.ConfirmSkillsComponent
  //     ),
  // },
  {
    path: '',
    children: LandingRoutes,
  },
  {
    path: '',
    component: SuiteComponent,
    children: [
      {
        path: 'suite',
        loadChildren: () =>
          import('./suite/suite.module').then((m) => m.SuiteModule),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'not-found',
  },

  { path: 'not-found', component: NotFoundPageComponent },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      scrollPositionRestoration: 'enabled',
      preloadingStrategy: NoPreloading,
    }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
