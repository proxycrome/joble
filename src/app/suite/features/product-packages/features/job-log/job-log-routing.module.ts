import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ActivityLogComponent } from './pages/activity-log/activity-log.component';

const routes: Routes = [
  { path: "", redirectTo: "activity", pathMatch: "full"},
  { path: "activity", component: ActivityLogComponent },
  { path: "**", redirectTo: "activity", pathMatch: "full"}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class JobLogRoutingModule { }
