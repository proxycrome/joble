import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BaseUrlService } from './base-url.service';
import {
  AcceptInboundCallRequest,
  AddParticipantToCallRequest,
  AnswerCallRequest,
  CallHistoryRequest,
  EndLiveKitCallRequest,
  ForwardCallRequest,
  InitiateCallRequest,
  RemoveParticipantFromCallRequest,
} from '../models/telephony';
import { QueryResponse } from '../models/base/query-results.modet';

@Injectable({
  providedIn: 'root',
})
export class TelephonyService {
  API_BASE_URL = 'api';

  constructor(private http: HttpClient, private $base: BaseUrlService) {
    this.API_BASE_URL = this.$base.getURL();
  }

  initiateCall(request: InitiateCallRequest) {
    return this.http.post<QueryResponse<any>>(
      `${this.API_BASE_URL}/telephony/initiate-call`,
      request
    );
  }

  answerCall(request: AnswerCallRequest) {
    return this.http.post<QueryResponse<any>>(
      `${this.API_BASE_URL}/telephony/answer-call`,
      request
    );
  }

  endCall(request: EndLiveKitCallRequest) {
    return this.http.post<QueryResponse<any>>(
      `${this.API_BASE_URL}/telephony/end-call`,
      request
    );
  }

  addParticipantToCall(request: AddParticipantToCallRequest) {
    return this.http.post<QueryResponse<any>>(
      `${this.API_BASE_URL}/telephony/add-participant`,
      request
    );
  }

  removeParticipantFromCall(request: RemoveParticipantFromCallRequest) {
    return this.http.post<QueryResponse<any>>(
      `${this.API_BASE_URL}/telephony/remove-participant`,
      request
    );
  }

  forwardCall(request: ForwardCallRequest) {
    return this.http.post<QueryResponse<any>>(
      `${this.API_BASE_URL}/telephony/forward-call`,
      request
    );
  }

  acceptInboundCall(request: AcceptInboundCallRequest) {
    return this.http.post<QueryResponse<any>>(
      `${this.API_BASE_URL}/telephony/accept-inbound-call`,
      request
    );
  }

  getSession(sessionId: string) {
    return this.http.get<QueryResponse<any>>(
      `${this.API_BASE_URL}/telephony/session/${sessionId}`
    );
  }

  getCallHistory(request: CallHistoryRequest) {
    return this.http.get<QueryResponse<any>>(
      `${this.API_BASE_URL}/telephony/call-history/${request.phoneNumberId}`,
      {
        params: {
          startDate: request.startDate,
          endDate: request.endDate,
        },
      }
    );
  }

  getCallRecording(callId: string) {
    return this.http.get<QueryResponse<any>>(
      `${this.API_BASE_URL}/telephony/recording/${callId}`
    );
  }

  getCallTranscription(callId: string) {
    return this.http.get<QueryResponse<any>>(
      `${this.API_BASE_URL}/telephony/transcription/${callId}`
    );
  }

  getCallAnalytics(phoneNumberId: string, startDate: string, endDate: string) {
    return this.http.get<QueryResponse<any>>(
      `${this.API_BASE_URL}/telephony/analytics/${phoneNumberId}`,
      { params: { startDate, endDate } }
    );
  }
}
