import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs/internal/BehaviorSubject';

export interface ITenantUser {
  userData: any, 
  subdomain: string,
  appName: string
}
@Injectable({
  providedIn: 'root'
})
export class PersistUserService {
  private tenantUser = new BehaviorSubject<ITenantUser>({ userData: {}, subdomain: '', appName: '' });
  $tenantUser = this.tenantUser.asObservable();

  private meetingUser = new BehaviorSubject<any>({ link: '' });
  $meetingUser = this.meetingUser.asObservable();

  constructor(@Inject(DOCUMENT) private document: Document) { 
  }
  
  updateTenantUser(tenantUser: ITenantUser) {
    this.tenantUser.next(tenantUser);
  }
  
  updateMeetingUser(meetingUser: any) {
    this.meetingUser.next(meetingUser);
  }

}
