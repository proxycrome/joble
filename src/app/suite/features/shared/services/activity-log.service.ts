import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { QueryParamsModel } from '../models/base/query-param.model';
import { BaseUrlService } from './base-url.service';
import { HttpUtilService } from './http-util.service';
import { ShareActivity } from '../models/logs/activity-log.model';

@Injectable({
  providedIn: 'root'
})
export class ActivityLogService {

  API_BASE_URL = 'api';

  constructor(private http: HttpClient, private $base: BaseUrlService, private httpUtils: HttpUtilService) {
    this.API_BASE_URL = this.$base.getURL();
  }

  fetchNewActivityLogs(payload: any): Observable<any> {
    return this.http
      .post<any>(
        this.API_BASE_URL + `/admin/getactivitylogswithfilters?`, payload
      )
  }

  fetchActivityLogs(queryParams: any): Observable<any> {
    console.log(queryParams)
    return this.http.get(this.API_BASE_URL + '/Activity/GetActivitiesWithFilters', {
      params: queryParams
    });
  }

  activityLogsSettings(queryParams: any): Observable<any> {
    console.log(queryParams)
    return this.http.put(this.API_BASE_URL + '/Activity/ActivitySettings', {}, {
      params: queryParams
    });
  }

  activityLogsSettingsPerTeam(data: any): Observable<any> {
    console.log(data)
    return this.http.post(this.API_BASE_URL + '/Activity/ActivityPermissionsRequestForTeams', data);
  }

  shareActivity(data: ShareActivity): Observable<any> {
    return this.http.post(this.API_BASE_URL + `/activity/shareactivity`, data)
  }
}
