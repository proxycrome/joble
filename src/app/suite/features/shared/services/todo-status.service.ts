import { Params } from '@angular/router';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { QueryParamsModel } from '../models/base/query-param.model';
import { createTodoStatusModel, TodoStatusModel } from '../models/project/todo-status.model';
import { BaseUrlService } from './base-url.service';
import { HttpUtilService } from './http-util.service';
import { Update } from '@ngrx/entity';

@Injectable({
  providedIn: 'root'
})
export class TodoStatusService {
  API_BASE_URL = 'api';

  constructor(
    private http: HttpClient,
    private $base: BaseUrlService,
    private httpUtils: HttpUtilService
  ) {
    this.API_BASE_URL = this.$base.getURL();
  }

  fetchTodoStatusBySprintId(sprintId: string): Observable<any> {
     console.log(sprintId);

    return this.http.get(
      this.API_BASE_URL + '/Sprint/GetTodoStatusById/' + sprintId
    );
  }

  createTodoStatus(todoStatus: createTodoStatusModel, sprintId: string): Observable<TodoStatusModel> {
    return this.http.post<TodoStatusModel>(
      this.API_BASE_URL + '/Sprint/AddTodoStatus/', {Status: todoStatus, SprintId: sprintId}
    );
  }

  updateTodoStatus(todoStatus: Update<createTodoStatusModel>, statusId: string): Observable<any> {
    const Params: HttpParams = new HttpParams().set('status', todoStatus.changes.Status || '')
    return this.http.put<any>(
      this.API_BASE_URL + '/Sprint/UpdateTodoStatus/' + statusId, 
      null,
      { params: Params }
    );
  }

  deleteTodoStatus(todoId: string) {
    return this.http.delete(this.API_BASE_URL + '/Sprint/DeleteTodoStatus/' + todoId);
  }

  fetchTodoStatusByUserId(userId: string): Observable<any> {
    return this.http.get(
      `${this.API_BASE_URL}/Todo/GetProjectMgmt_TodoByUserId/${userId}`
    );
  }
}
