import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BaseUrlService } from './base-url.service';
import {
  MeetingAttendanceResponse,
  MeetingEffectivenessResponse,
  MeetingEfficiencyResponse,
  MeetingEfficiencyScoreResponse,
  MeetingEngagementResponse,
  MeetingMetricResponse,
  MeetingPunctualityResponse,
  MessageSuggestionRequest,
  MessageSuggestionResponse,
} from '../models/ai-models';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AiService {
  API_BASE_URL = 'api';

  constructor(private http: HttpClient, private $base: BaseUrlService) {
    this.API_BASE_URL = this.$base.getAiUrl();
  }

  getMessageSuggestion(conversation: MessageSuggestionRequest[]) {
    return this.http.post<MessageSuggestionResponse>(
      `${this.API_BASE_URL}/britney/suggest-message`,
      {
        conversation,
      }
    );
  }

  generatePDF(html: string): Observable<Blob> {
    return this.http.post(
      `${this.API_BASE_URL}/calendar/generate-pdf`,
      { html },
      {
        responseType: 'blob',
        headers: new HttpHeaders().append('Content-Type', 'application/json'),
      }
    );
  }

  getMeetingPunctuality(payload: { meeting_id: string; subdomain: string }) {
    return this.http.post<MeetingPunctualityResponse>(
      `${this.API_BASE_URL}/calendar/calculate-meeting-punctuality`,
      payload
    );
  }

  getMeetingAttendance(payload: { meeting_id: string; subdomain: string }) {
    return this.http.post<MeetingAttendanceResponse>(
      `${this.API_BASE_URL}/calendar/calculate-meeting-attendance`,
      payload
    );
  }

  getMeetingEngagement(payload: { meeting_id: string }) {
    return this.http.post<MeetingEngagementResponse>(
      `${this.API_BASE_URL}/calendar/calculate-meeting-engagement`,
      payload
    );
  }

  getMeetingEffectiveness(payload: { meeting_id: string }) {
    return this.http.post<MeetingEffectivenessResponse>(
      `${this.API_BASE_URL}/calendar/calculate-duration-effectiveness`,
      payload
    );
  }

  getPostMeetingEfficiency(
    payload: any
  ): Observable<MeetingEfficiencyResponse> {
    return this.http.post<any>(
      `${this.API_BASE_URL}/calendar/post-meeting-skill-match`,
      payload
    );
  }

  getOverallMeetingEfficiency(payload: { meeting_id: string }) {
    return this.http.post<MeetingEfficiencyScoreResponse>(
      `${this.API_BASE_URL}/calendar/overal-meeting-efficiency-score`,
      payload
    );
  }

  getMeetingMetricsByIndustry() {
    return this.http.get<Record<string, MeetingMetricResponse>>(
      `${this.API_BASE_URL}/calendar/industry-metrics-view`
    );
  }

  getMeetingMetricsByCompany() {
    return this.http.get<Record<string, MeetingMetricResponse>>(
      `${this.API_BASE_URL}/calendar/company-metrics-view`
    );
  }

  getMeetingMetricsByGlobal() {
    return this.http.get<Record<string, MeetingMetricResponse>>(
      `${this.API_BASE_URL}/calendar/global-metrics-view`
    );
  }

  getMeetingMetricsByUser(payload: { user_id: string; meeting_id: string }) {
    return this.http.get<any>(
      `${this.API_BASE_URL}/calendar/user-my-analytics`,
      {
        params: payload,
      }
    );
  }
}
