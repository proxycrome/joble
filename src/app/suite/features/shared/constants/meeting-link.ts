import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
export const JOBPRO_MEETING_BASE_URL_VALUE = 'meet.jobpro.com';
export const JOBPRO_MEETING_BASE_URL_TOKEN = new InjectionToken<string>(
  'Jobpro meeting link'
);
export const JOBPRO_MEETING_ID$ = new InjectionToken<Observable<string>>(
  'Jobpro meeting Id'
);
