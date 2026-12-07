import { Dialog } from '@angular/cdk/dialog';
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { InvitePeopleComponent } from '../invite-people/invite-people.component';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';

@Component({
  standalone: true,
  imports: [CommonModule, InvitePeopleComponent, MatDialogModule],
  selector: 'app-invite-external-button',
  templateUrl: './invite-external-button.component.html',
  styleUrls: ['./invite-external-button.component.scss'],
})
export class InviteExternalButtonComponent {
  constructor(private dialog: Dialog) {}

  showInvitePeopleModal() {
    this.dialog.open(InvitePeopleComponent, {
      providers(dialogRef, config, container) {
        return [{ provide: MatDialogRef, useValue: dialogRef }];
      },
    });
  }
}
