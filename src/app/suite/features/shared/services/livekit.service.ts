import { Injectable } from '@angular/core';
import { LiveKitAccessTokenRequest } from '../models/telephony';
import { BaseUrlService } from './base-url.service';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class LivekitService {
  private API_BASE_URL = 'api';

  constructor(
    private readonly http: HttpClient,
    private readonly $base: BaseUrlService
  ) {
    this.API_BASE_URL = this.$base.getURL();
  }

  generateAccessToken(request: LiveKitAccessTokenRequest) {
    return this.http.post(
      `${this.API_BASE_URL}/api/livekit/access-token`,
      request
    );
  }
}
