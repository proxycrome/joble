export interface AppIntegration {
  title: string;
  description: string;
  icon: string;
  type: IntegrationTypes;
}

export enum IntegrationTypes {
  GoogleCalendar = 'google-calendar',
  Gmail = 'gmail',
  MicrosoftOutlook = 'microsoft-outlook',
  LinkedIn = 'linkedin',
}

export enum IntegrationConnectorViews {
  Main,
  Review,
}
