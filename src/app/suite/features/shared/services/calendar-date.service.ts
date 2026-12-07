import { DOCUMENT } from '@angular/common';
import { Inject, Injectable, NgZone } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { BaseUrlService } from './base-url.service';
import { JpCalendarView } from '../models/calendar/calendar-view.model';

@Injectable({
  providedIn: 'root',
})
export class CalendarDateService {
  subject = new BehaviorSubject<any>('');
  skillssubject = new BehaviorSubject<any>([]);
  agendasubject = new BehaviorSubject<any>([]);
  datasubject = new BehaviorSubject<any>(null);
  dataSubject$: Observable<any[]> = this.datasubject.asObservable();
  data$: Observable<any[]> = this.subject.asObservable();
  suggested_skills$: Observable<any[]> = this.skillssubject.asObservable();
  generated_agenda$: Observable<any[]> = this.agendasubject.asObservable();
  viewsubject = new BehaviorSubject<JpCalendarView>(JpCalendarView.Day);
  viewdata$: Observable<JpCalendarView> = this.viewsubject.asObservable();
  daysubject = new BehaviorSubject<any>(false);
  setday$: Observable<any[]> = this.daysubject.asObservable();
  datesubject = new BehaviorSubject<any>(new Date());
  current_date$: Observable<any[]> = this.datesubject.asObservable();
  newmeetingsubject = new BehaviorSubject<any>(false);
  newmeeting$: Observable<any[]> = this.newmeetingsubject.asObservable();
  newtriggersubject = new BehaviorSubject<any>(false);
  newTrigger$: Observable<any[]> = this.newtriggersubject.asObservable();
  constructor(
    private ngZone: NgZone,
    @Inject(DOCUMENT) private document: Document,
    private base$: BaseUrlService
  ) {}

  joinMeeting(tenant: any, subDomain: any, app = 'joble') {
    if (tenant && app) {
      const link = 'https://webrtc.pactocoin.com';
      // const targetDomain = 'https://webrtc.pactocoin.com/iframe.html';
      const targetDomain = subDomain;

      // Create iFrame
      let iFrame = this.appendFrame(targetDomain);
      setTimeout(() => {
        let iWindow = (iFrame as HTMLIFrameElement).contentWindow;
        if (iWindow) {
          try {
            iWindow.postMessage(
              JSON.stringify({ key: 'tenantUser', data: tenant }),
              targetDomain
            );
            setTimeout(() => {
              // console.log(iWindow?.fetch(targetDomain) , 'posted check');
              console.log(targetDomain, 'posted check');
              console.log(tenant, 'posted check');
              this.ngZone.run(() => {
                this.document.location.href = targetDomain;
              });
            }, 500); // Optional
          } catch (e) {
            alert('Pls try again!');
          }
        }
      }, 500); // Some delay
    }
  }

  performSwitch(tenant: any, subdomain: any) {
    console.log(tenant);

    if (tenant && subdomain) {
      const link = this.base$.getRTCAppOnSubdomain(subdomain, '');
      const targetDomain = this.base$.getRTCIFrameOnSubdomain();

      // Create iFrame
      let iFrame = this.appendFrame(targetDomain);
      setTimeout(() => {
        let iWindow = (iFrame as HTMLIFrameElement).contentWindow;
        if (iWindow) {
          try {
            iWindow.postMessage(
              JSON.stringify({ key: 'tenantUser', data: tenant }),
              targetDomain
            );
            setTimeout(() => {
              // console.log(iWindow?.fetch(targetDomain) , 'posted check');
              this.ngZone.run(() => {
                window.open(link, '_blank');
              });
            }, 200); // Optional
          } catch (e) {
            alert('Pls try again!');
          }
        }
      }, 1000); // Some delay
    }
  }

  appendFrame(src: any) {
    const iframe = document.createElement('iframe');
    iframe.id = 'user-iframe';
    iframe.style.display = 'none';
    (<HTMLIFrameElement>iframe).src = src;

    document.body.appendChild(iframe);
    return this.document.getElementById('user-iframe');
  }
}
