import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { QueryParamsModel } from '../models/base/query-param.model';
import { BaseUrlService } from './base-url.service';
import { HttpUtilService } from './http-util.service';

@Injectable({
  providedIn: 'root'
})
export class ReportService {

  API_BASE_URL = 'api';

  constructor(private http: HttpClient, private $base: BaseUrlService, private httpUtils: HttpUtilService) {
    this.API_BASE_URL = this.$base.getURL();
  }

  fetchSprintReports(queryParams: QueryParamsModel): Observable<any> {
    const httpParams = this.httpUtils.getFindHTTPParams(queryParams);
     console.log(httpParams)
    return this.http.get(this.API_BASE_URL + '/Sprint/Report/GetSprintReportsSummary');
  }
  
  sprintReportDetails(sprintId: string): Observable<any> {
    return this.http.get(this.API_BASE_URL + '/Sprint/Report/GetSprintReportsDetails/' +sprintId)
  }
  
  deleteSprintReport(sprintId: string): Observable<any> {
    return this.http.delete(this.API_BASE_URL + '/Sprint/RemoveSprint/' +sprintId)
  }

  fetchProjectReports(queryParams: QueryParamsModel): Observable<any> {
    const httpParams = this.httpUtils.getFindHTTPParams(queryParams);
     console.log(httpParams)
    return this.http.get(this.API_BASE_URL + '/Project/Report/GetProjectReportSummary');
  }
  
  projectReportDetails(projectId: string): Observable<any> {
    return this.http.get(this.API_BASE_URL + '/Project/Report/GetProjectReportDetails/' +projectId)
  }
  
  deleteProjectReport(projectId: string): Observable<any> {
    return this.http.delete(this.API_BASE_URL + '/Project/Report/GetProjectReportDetails/' +projectId)
  }
}
