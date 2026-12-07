import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BaseUrlService } from './base-url.service';

@Injectable({
  providedIn: 'root'
})
export class MemberService {

  API_BASE_URL = 'api';

  constructor(private http: HttpClient, private $base: BaseUrlService) {
    this.API_BASE_URL = this.$base.getURL();
  }

  sendInvite(payload: any) {
    return this.http.post(this.API_BASE_URL + `/jobcrmproject/send-user-invitation`, payload)
  }
}
 