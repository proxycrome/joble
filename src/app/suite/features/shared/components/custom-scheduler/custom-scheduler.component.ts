import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SchedulerComponent } from "../scheduler/scheduler.component";

@Component({
  selector: 'app-custom-scheduler',
  standalone: true,
  imports: [CommonModule, SchedulerComponent],
  templateUrl: './custom-scheduler.component.html',
  styleUrls: ['./custom-scheduler.component.scss']
})
export class CustomSchedulerComponent {

}
