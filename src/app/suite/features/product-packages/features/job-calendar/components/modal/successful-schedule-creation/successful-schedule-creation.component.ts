import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-successful-schedule-creation',
  templateUrl: './successful-schedule-creation.component.html',
  styleUrls: ['./successful-schedule-creation.component.scss'],
})
export class SuccessfulScheduleCreationComponent {
  constructor(
    public dialogRef: MatDialogRef<SuccessfulScheduleCreationComponent>
  ) {}
}
