import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { QueryParamsModel } from '../models/base/query-param.model';
import { createSprintModel, SprintModel } from '../models/project/sprint.model';
import { BaseUrlService } from './base-url.service';
import { HttpUtilService } from './http-util.service';
import { Update } from '@ngrx/entity';

@Injectable({
  providedIn: 'root'
})
export class SprintService {
  API_BASE_URL = 'api';

  constructor(private http: HttpClient, private $base: BaseUrlService, private httpUtils: HttpUtilService) {
    this.API_BASE_URL = this.$base.getURL();
  }

  fetchSprints(queryParams: QueryParamsModel): Observable<any> {
    const httpParams = this.httpUtils.getFindHTTPParams(queryParams);
     console.log(httpParams)
    return this.http.get(this.API_BASE_URL + '/sprint/getallsprints', {
      params: httpParams
    });
  }
  
  fetchSprintsByProjectId(projectId: string): Observable<any> {
    return this.http.get(this.API_BASE_URL + '/Sprint/GetSprintByProjectIdPaginated/' + projectId)
    // return this.http.get(this.API_BASE_URL + '/Sprint/Sprint/ProjectId/' + projectId)
  }
  
  createSprint(sprint: createSprintModel, projectId: string): Observable<SprintModel> {
    return this.http.post<SprintModel>(this.API_BASE_URL + '/Sprint/AddSprint/'+ projectId, sprint);
  }
  
  updateSprintStatus(sprintId: string, status: any): Observable<SprintModel> {
     console.log(status)
    return this.http.put<SprintModel>(this.API_BASE_URL + '/Sprint/UpdateSprintStatus/'+ sprintId, {
      params: { status }
    });
  }

  updateSprint(sprint: Update<SprintModel>): Observable<SprintModel> {
    let sprintData = sprint.changes;
    let sprintId = sprint.id;
     console.log(sprintData, sprintId)
    return this.http.put<SprintModel>(this.API_BASE_URL + '/sprint/updatesprint/'+sprintId, sprintData);
  }

  updateTodoStatus(id: string, status: string): Observable<any> {
    return this.http.put<any>(this.API_BASE_URL + `/sprint/updatetodostatus/${id}?status=${status}`, '');
  }
  
  fetchTags(tenantId: string): Observable<any> {
    return this.http.get(this.API_BASE_URL + '/Tag/tags/tenantId', {
      params: { tenantId: tenantId }
    })
  }
  
  fetchTagsbyUserId(userid: string): Observable<any> {
    return this.http.get(this.API_BASE_URL + '/tag/tags/getbyuserid/userid', {
      params: { userId: userid }
    })
  }
  
  createTag(tagName: string, tenantId: string, userid: string): Observable<any> {
    return this.http.post(this.API_BASE_URL + '/Tag', { TagName: tagName, TenantId: tenantId, UserId: userid })
  }
  
  deleteSprint(id: string): Observable<any> {
    return this.http.delete(this.API_BASE_URL + '/Sprint/RemoveSprint/' +id)
  }
}
