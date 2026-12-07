import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'generic-modal-container',
  templateUrl: './generic-modal-container.component.html',
  styleUrls: ['./generic-modal-container.component.scss']
})
export class GenericModalContainer  implements OnInit {

  constructor(public dialogRef: MatDialogRef<GenericModalContainer>,
    @Inject(MAT_DIALOG_DATA) public data: any) {
    dialogRef.disableClose = true;
  }

  ngOnInit() {
  }

  close(event?: any): void {
    this.dialogRef.close(event);
  }

}
