import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { JobIdComponent } from "./job-id.component";

const routes: Routes = [
    {
      path: '', component: JobIdComponent
    }
]

@NgModule({
  imports: [
    RouterModule.forChild(routes),
  ],
  exports: [RouterModule],
})
export class JobIdRoutingModule {}