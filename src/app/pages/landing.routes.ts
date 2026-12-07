import { Routes } from '@angular/router';
import { BookingRoutes } from './booking/booking.routes';

export const LandingRoutes: Routes = [
  {
    path: 'booking',
    title: 'Booking - Joble.app',
    loadComponent: () =>
      import('./booking/booking.component').then((m) => m.BookingComponent),
    children: BookingRoutes,
  },
  {
    path: 'confirm-skills',
    title: 'Confirm Skills - Joble.app',
    loadComponent: () =>
      import('./confirm-skills/confirm-skills.component').then(
        (m) => m.ConfirmSkillsComponent
      ),
  },
];
