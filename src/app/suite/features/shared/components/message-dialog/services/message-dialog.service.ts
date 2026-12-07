import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MessageDialogComponent } from '../components/message-dialog.component';
import { MessageDialogConfig } from '../models/message-dialog';
import { MessageDialogTypes } from '../models/message-dialog-enums';

@Injectable({
  providedIn: 'root',
})
export class MessageDialogService {
  defaultConfig: MessageDialogConfig = {
    disableClose: false,
    size: 'md',
    type: MessageDialogTypes.Info,
    actionText: {
      accept: 'YES',
      decline: 'NO',
    },
  };
  constructor(private dialog: MatDialog) {}

  open(config: MessageDialogConfig) {
    config = { ...this.defaultConfig, ...config };
    const dialog = this.dialog.open(MessageDialogComponent, {
      data: config,
      disableClose: true,
      panelClass: ['message-dialog'],
      role: 'dialog',
      // position: { top: '5px', right: '5px' },
    });
    return dialog.afterClosed();
  }
}
