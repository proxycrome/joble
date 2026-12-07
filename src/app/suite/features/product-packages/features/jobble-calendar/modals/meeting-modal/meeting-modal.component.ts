import { Component, Inject, OnDestroy } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CalendarDateService } from 'src/app/suite/features/shared/services/calendar-date.service';

@Component({
  selector: 'app-meeting-modal',
  templateUrl: './meeting-modal.component.html',
  styleUrls: ['./meeting-modal.component.scss']
})
export class MeetingModalComponent {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogref: MatDialogRef<MeetingModalComponent>,
    private calendarService: CalendarDateService,
  ){
    if (data) {
      this.calendarService.datasubject.next(data)
    }
  }

  close(status: boolean){
    if(status)
      this.dialogref.close(true);

    if(!status)
      this.dialogref.close();
  }

  OnDestroy(){
    this.calendarService.datasubject.next(null)
  }
}
