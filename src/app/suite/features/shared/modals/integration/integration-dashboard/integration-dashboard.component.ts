import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from 'src/environments/environments';
import { IntegrationAppCardComponent } from '../components/integration-app-card/integration-app-card.component';
import { AppIntegration, IntegrationTypes } from '../../../models/integration';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-integration-dashboard',
  standalone: true,
  imports: [CommonModule, IntegrationAppCardComponent],
  templateUrl: './integration-dashboard.component.html',
  styleUrls: ['./integration-dashboard.component.scss'],
})
export class IntegrationDashboardComponent {
  public readonly iconBaseUrl = environment.assetsIconsBaseUrl;
  public readonly apps: AppIntegration[] = [
    {
      description: `Google Calendar lets you organize your schedule and share events with co-workers and friends. With Google's free online calendar, it's easy to keep track of your daily schedule.`,
      icon: 'google-calendar.svg',
      title: 'Google Calendar',
      type: IntegrationTypes.GoogleCalendar,
    },
    {
      description:
        'Microsoft Outlook is a web-based suite of webmail, contacts, tasks, and calendaring services.',
      icon: 'ms-outlook.svg',
      title: 'Microsoft Outlook',
      type: IntegrationTypes.MicrosoftOutlook,
    },
    {
      description: `LinkedIn is the world's largest social network for professionals. Manage your professional identity. Build and engage with your professional network. Access knowledge, insights and opportunities.`,
      icon: 'linkedin.svg',
      title: 'LinkedIn',
      type: IntegrationTypes.LinkedIn,
    },
    {
      description:
        'Gmail One of the most popular email services, Gmail keeps track of all your emails with threaded conversations, tags, and Google-powered search to find any message you need.',
      icon: 'gmail.svg',
      title: 'Gmail',
      type: IntegrationTypes.Gmail,
    },
  ];

  constructor(private dialogRef: MatDialogRef<IntegrationDashboardComponent>) {}

  close() {
    this.dialogRef.close();
  }
}
