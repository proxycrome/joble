import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environments';
import {
  AcceptCallRequest,
  AcceptCallResponse,
  EndCallRequest,
} from '../models/telephony';
import { QueryResponse } from '../models/base/query-results.modet';

@Injectable({
  providedIn: 'root',
})
export class PhoneNumberService {
  public API_BASE_URL = environment.API_BASE_URL;

  constructor(private http: HttpClient) {}

  acceptCall(request: AcceptCallRequest) {
    return this.http.post<QueryResponse<AcceptCallResponse>>(
      `${this.API_BASE_URL}/phonenumber/accept-call`,
      request
    );
  }

  endCall(request: EndCallRequest) {
    return this.http.post<QueryResponse<AcceptCallResponse>>(
      `${this.API_BASE_URL}/phonenumber/end-call`,
      request
    );
  }
}
