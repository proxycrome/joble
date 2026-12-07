import { Routes } from '@angular/router';

export const BookingRoutes: Routes = [
  {
    path: 'all',
    title: 'Bookings - Joble.app',
    loadComponent: () =>
      import('./booking-feed/booking-feed.component').then(
        (m) => m.BookingFeedComponent
      ),
  },
  {
    path: ':id',
    title: 'Book Meeting - Joble.app',
    loadComponent: () =>
      import('./book-meeting/book-meeting.component').then(
        (m) => m.BookMeetingComponent
      ),
  },
  {
    path: 'cancel/:id/:mail',
    title: 'Cancel Booking - Joble.app',
    loadComponent: () =>
      import('./cancel-meeting/cancel-meeting.component').then(
        (m) => m.CancelMeetingComponent
      ),
  },
  {
    path: 'reschedule/:id/:mail',
    title: 'Reschedule Booking - Joble.app',
    loadComponent: () =>
      import('./reschedule-meeting/reschedule-meeting.component').then(
        (m) => m.RescheduleMeetingComponent
      ),
  },
];
