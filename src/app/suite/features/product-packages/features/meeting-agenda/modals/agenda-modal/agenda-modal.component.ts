import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-agenda-modal',
  templateUrl: './agenda-modal.component.html',
  styleUrls: ['./agenda-modal.component.scss'],
})
export class AgendaModalComponent {
  constructor(
    public dialogRef: MatDialogRef<AgendaModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  close(status: boolean) {
    if (status) this.dialogRef.close(true);

    if (!status) this.dialogRef.close();
  }

  closeWithFile(file?: File) {
    this.dialogRef.close(file);
  }
}
