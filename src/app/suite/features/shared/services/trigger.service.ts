import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import {
  createTriggerModel,
  TriggerModel,
} from '../models/project/trigger.model';
import { BaseUrlService } from './base-url.service';
import { HttpUtilService } from './http-util.service';
import { QueryResponse } from '../models/base/query-results.modet';

@Injectable({
  providedIn: 'root',
})
export class TriggerService {
  API_BASE_URL = 'api';

  constructor(
    private http: HttpClient,
    private $base: BaseUrlService,
    private httpUtils: HttpUtilService
  ) {
    this.API_BASE_URL = this.$base.getURL();
  }

  // fetchTriggers(queryParams: QueryParamsModel): Observable<any> {
  //   const httpParams = this.httpUtils.getFindHTTPParams(queryParams);
  //    console.log(httpParams)
  //   return this.http.get(this.API_BASE_URL + '/Trigger/GetTrigger');
  // }

  createTrigger(trigger: createTriggerModel): Observable<TriggerModel> {
    return this.http.post<TriggerModel>(
      this.API_BASE_URL + '/ProjectTrigger/addtrigger',
      trigger
    );
  }

  deleteTrigger(id: any): Observable<any> {
    console.log(id);

    return this.http.delete(this.API_BASE_URL + '/projecttrigger/delete/' + id);
  }

  getTriggersByUserId(userId: string) {
    return this.http
      .get<QueryResponse<TriggerModel[]>>(
        `${this.API_BASE_URL}/ProjectTrigger/GetTriggersByUserId/${userId}`
      )
      .pipe(map((response) => response.Data));
  }
}
