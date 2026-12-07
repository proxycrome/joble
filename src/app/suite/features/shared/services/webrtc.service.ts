import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BaseUrlService } from './base-url.service';
import {
  CallSessionDto,
  InitiateCallRequest,
  WebRTCCallSession,
} from '../models/telephony';
import { QueryResponse } from '../models/base/query-results.modet';

@Injectable({
  providedIn: 'root',
})
export class WebrtcService {
  API_BASE_URL = 'api';

  constructor(private http: HttpClient, private $base: BaseUrlService) {
    this.API_BASE_URL = this.$base.getURL();
  }

  public makeCall(request: InitiateCallRequest) {
    return this.http.post<QueryResponse<WebRTCCallSession>>(
      `${this.API_BASE_URL}/webrtc/make-call`,
      request
    );
  }
}
