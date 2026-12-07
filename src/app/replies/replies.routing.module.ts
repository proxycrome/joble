import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReplyComponent } from './reply/reply.component';
import { ClosedMeetingComponent } from './closed-meeting/closed-meeting.component';

const routes: Routes = [
    {path: '', component: ReplyComponent, pathMatch: 'prefix'},
    {path: 'closed-meeting', component: ClosedMeetingComponent},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RepliesRoutingModule { }