import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from 'src/environments/environments';
import { AppIntegration } from '../../../../models/integration';
import { MatDialog } from '@angular/material/dialog';
import { IntegrationConnectorComponent } from '../integration-connector/integration-connector.component';

@Component({
  selector: 'app-integration-app-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './integration-app-card.component.html',
  styleUrls: ['./integration-app-card.component.scss'],
})
export class IntegrationAppCardComponent {
  @Input({ required: true }) app!: AppIntegration;
  public iconBaseUrl = environment.assetsIconsBaseUrl;

  constructor(private readonly dialog: MatDialog) {}

  connect() {
    this.dialog.open(IntegrationConnectorComponent, {
      disableClose: true,
      data: this.app,
    });
  }
}
