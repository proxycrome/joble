import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SessionComponent } from './session/session.component';
import { AllBookingComponent } from './all-booking/all-booking.component';
import { RescheduleComponent } from './reschedule/reschedule.component';

const routes: Routes = [
  {path: ':id', component: SessionComponent},
  {path: 'all/teams', component: AllBookingComponent},
  {path: 'reschedule/:id/:email', component: RescheduleComponent},
  {path: 'cancel/:id/:email', component: RescheduleComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BookingRoutingModule { }
