import { Component, Inject } from '@angular/core';
import { MessageDialogConfig } from '../models/message-dialog';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MessageDialogTypes } from '../models/message-dialog-enums';
import { environment } from 'src/environments/environments';

@Component({
  selector: 'app-message-dialog',
  templateUrl: './message-dialog.component.html',
  styleUrls: ['./message-dialog.component.scss'],
})
export class MessageDialogComponent {
  public iconAssets = environment.assetsIconsBaseUrl;
  constructor(@Inject(MAT_DIALOG_DATA) public data: MessageDialogConfig) {}

  get btnStyle() {
    switch (this.data.type) {
      case MessageDialogTypes.Danger:
        return 'btn-danger';
      case MessageDialogTypes.Info:
        return 'btn-info';
      case MessageDialogTypes.Warning:
        return 'btn-warning';
      case MessageDialogTypes.Success:
      default:
        return 'btn-light';
    }
  }
}
