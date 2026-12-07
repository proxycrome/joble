import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MainNotificationPageComponent } from './pages/main-notification-page/main-notification-page.component';

const routes: Routes = [
  { path: "", redirectTo: "pane", pathMatch: "full"},
  { path: "pane", component: MainNotificationPageComponent },
  { path: "**", redirectTo: "pane", pathMatch: "full"}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class JobNotificationRoutingModule { }
