import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-confirmation-modal',
  templateUrl: './confirmation-modal.component.html',
  styleUrls: ['./confirmation-modal.component.scss'],
})
export class ConfirmationModalComponent {
  readonly iconBaseUrl: string = environment.assetsIconsBaseUrl;
  readonly imgBaseUrl: string = environment.assetsImagesBaseUrl;
  operationType = 'meeting';
  constructor(
    public dialogRef: MatDialogRef<ConfirmationModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    // dialogRef.updateSize('500px')
    this.operationType = data.type == 'trigger' ? 'Trigger' : 'Meeting';
  }

  close(result = false) {
    this.dialogRef.close(result);
  }

  get question() {
    return `Deleting ${this.operationType.toLowerCase()} will remove ${this.operationType.toLowerCase()} from your calander and erase all ${this.operationType.toLowerCase()} data.`;
  }

  get key() {
    return `Delete ${this.operationType}`;
  }
}
