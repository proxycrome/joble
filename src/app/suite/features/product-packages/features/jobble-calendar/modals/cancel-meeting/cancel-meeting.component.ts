import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-cancel-meeting',
  templateUrl: './cancel-meeting.component.html',
  styleUrls: ['./cancel-meeting.component.scss']
})
export class CancelMeetingComponent {
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly imgBaseUrl: string = environment.assetsImagesBaseUrl;

  constructor(public dialogRef: MatDialogRef<CancelMeetingComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any) {
      // dialogRef.updateSize('500px')
  }

  updateFormValue(data: string){
    this.data.message = data;
  }

  close(){
    this.dialogRef.close()
  }

}
