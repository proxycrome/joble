import { HttpBackend, HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, Signal } from '@angular/core';
import {
  AiPhoneActivitiesRequest,
  AiPhoneActivity,
  AiPhoneActivityMetricRequest,
} from '../models/ai-agent';
import { BaseUrlService } from './base-url.service';
import { QueryResponse } from '../models/base/query-results.modet';
import { environment } from 'src/environments/environments';
import { UserModel } from '../models/user/user.model';
import { Store } from '@ngrx/store';
import { selectCurrentUser } from '@store/auth.store';
import { CookieService } from 'ngx-cookie-service';

@Injectable({
  providedIn: 'root',
})
export class AiPhoneAgentService {
  private readonly httpOverride: HttpClient;
  private API_BASE_URL = environment.API_BASE_URL;
  private currentUser: Signal<UserModel | null | undefined>;

  constructor(
    private readonly cookie$: CookieService,
    private readonly httpBackend: HttpBackend,
    private readonly http: HttpClient,
    private readonly store: Store
  ) {
    this.httpOverride = new HttpClient(this.httpBackend);
    this.currentUser = this.store.selectSignal(selectCurrentUser);
  }

  private getHeaders() {
    return new HttpHeaders({
      Subdomain: this.currentUser()?.userCompany.tenant.Subdomain,
      Authorization: `Bearer ${this.cookie$.get('token')}`,
    });
  }

  campaignDetails(request: { campaign_id: string }) {
    return this.httpOverride.post(
      `${environment.PHONE_AGENT_API}/start-campaign`,
      request
    );
  }

  getBritneyActivityLog(request: AiPhoneActivitiesRequest) {
    return this.httpOverride.post<
      QueryResponse<{
        Activities: AiPhoneActivity[];
        HasNextPage: boolean;
        HasPreviousPage: boolean;
        PageNumber: number;
        PageSize: number;
        TotalCount: number;
        TotalPages: number;
      }>
    >(`${this.API_BASE_URL}/britneyai/getbritneyactivitylog`, request, {
      headers: this.getHeaders(),
    });
  }

  getBritneyStatistics(request: AiPhoneActivityMetricRequest) {
    return this.http.post<QueryResponse<any>>(
      `${this.API_BASE_URL}/britneyai/getbritneystatistics`,
      request
    );
  }

  getTotalBritneyActions(request: AiPhoneActivityMetricRequest) {
    return this.http.post<QueryResponse<any>>(
      `${this.API_BASE_URL}/britneyai/gettotalbritneyactions`,
      request
    );
  }
}
