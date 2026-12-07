import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { QueryParamsModel } from '../models/base/query-param.model';
import { BaseUrlService } from './base-url.service';
import { HttpUtilService } from './http-util.service';
import { Update } from '@ngrx/entity';
import { createTimeSheet } from '../models/project/timesheet.model';

@Injectable({
  providedIn: 'root'
})
export class TimesheetService {

  API_BASE_URL = 'api';

  constructor(private http: HttpClient, private $base: BaseUrlService, private httpUtils: HttpUtilService) {
    this.API_BASE_URL = this.$base.getURL();
  }

  fetchTimesheets(queryParams: QueryParamsModel): Observable<any> {
     console.log(queryParams)
    const httpParams: HttpParams = this.httpUtils.getFindHTTPParams(queryParams);
     console.log(httpParams)
    return this.http.get(this.API_BASE_URL + '/TimeSheet/GetTimeSheet', {
      params: httpParams
    });
  }

  fetchEntriesByProject(queryParams: QueryParamsModel, projectIds: String[], data: any, isArchived: boolean): Observable<any> {
     console.log(queryParams)
    let httpParams: HttpParams = this.httpUtils.getFindHTTPParams(queryParams);

    if (projectIds.length)
      httpParams = httpParams.append('projectIds', `${projectIds}`);

    httpParams = httpParams.append('isArchived', isArchived)
     console.log(httpParams)

    return this.http.post(this.API_BASE_URL + '/TimeSheet/GetTimeSheetRecords', data, {
      params: httpParams
    });
  }

  fetchTimesheetByProject(payload: any): Observable<any> {
    return this.http.post(this.API_BASE_URL + `/Timesheet/gettimesheetrecordsforprojects`, payload)
  }

  fetchTimesheetStats(queryParams: QueryParamsModel, projectIds: String[], data: any): Observable<any> {
    console.log(queryParams)
    let httpParams: HttpParams = this.httpUtils.getFindHTTPParams(queryParams);

    if (projectIds.length)
      httpParams = httpParams.append('projectIds', `${projectIds}`);

    return this.http.get(this.API_BASE_URL + '/TimeSheet/CalculateTimeSheetHours', {
      params: httpParams
    });
  }

  fetchTodoComments(projectId: string, todoId: string): Observable<any> {
    return this.http.get(this.API_BASE_URL + '/TimeSheet/gettododetailsbytodoid', {
      params: { projectId, todoId }
    });
  }

  fetchTodoCommentsbyID(todoId: string): Observable<any> {
    return this.http.get(this.API_BASE_URL + `/TimeSheet/gettodocomments/${todoId}`, {
      params: {}
    });
  }

  createTimesheet(timesheet: createTimeSheet): Observable<any> {
    return this.http.post<createTimeSheet>(this.API_BASE_URL + '/TimeSheet/AddTimeSheet', timesheet);
  }

  addInternalTeamMembers(teamid: string, members: string[]): Observable<any> {
    return this.http.post<any>(this.API_BASE_URL + `/teamsheet/addinternalteammembers/${teamid}`, members);
  }

  getdashboarddata(filters: any): Observable<any> {
    return this.http.post<any>(this.API_BASE_URL + '/timesheet/getdashboarddata', filters);
  }

  deleteTimesheet(id: string) {
    return this.http.delete(this.API_BASE_URL + '/TimeSheet/TimeSheet/' + id);
  }

  updateRecordedTimeForTodo(id: string, time: string) {
    return this.http.put(this.API_BASE_URL + '/timesheet/updaterecordedtimefortodo/' + id, {}, {
      params: { time }
    });
  }

  archiveTodos(todoIds: string[]) {
    return this.http.put(this.API_BASE_URL + '/timesheet/archivetodos', todoIds);
  }

  unarchiveTodos(todoIds: string[]) {
    return this.http.put(this.API_BASE_URL + '/timesheet/unarchivetodos', todoIds);
  }

  // Add Comment | Lock | Approve | Toggle isBillable
  addCommenttoTodo(id: string, comment: string): Observable<any> {
    return this.http.post(this.API_BASE_URL + '/timesheet/addcommenttotodo/' + id + `?comment=${comment}`, '');
  }

  updateTodoMetadata(id: string, metadata: any): Observable<any> {
    return this.http.put(this.API_BASE_URL + '/timesheet/updatetodo/' + id, metadata);
  }

  lockMultipleTodos(todoIds: string[]) {
    return this.http.put(this.API_BASE_URL + '/timesheet/locktodos', todoIds);
  }

  topRecentActivities(numberOfActivities: number) {
    return this.http.get(this.API_BASE_URL + '/timesheet/toprecentactivities', {
      params: { numberOfActivities }
    });
  }
}
