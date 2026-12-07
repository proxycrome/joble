import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { QueryParamsModel } from '../models/base/query-param.model';
import { createProjectModel, ProjectModel } from '../models/project/project.model';
import { BaseUrlService } from './base-url.service';
import { HttpUtilService } from './http-util.service';
import { Update } from '@ngrx/entity';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {

  API_BASE_URL = 'api';
  testOnboarding!: Function;

  constructor(private http: HttpClient, private $base: BaseUrlService, private httpUtils: HttpUtilService) {
    this.API_BASE_URL = this.$base.getURL();
    this.getProjectOnboardData()
  }

  fetchProjects(queryParams: QueryParamsModel): Observable<any> {
     console.log(queryParams)
    const httpParams: HttpParams = this.httpUtils.getFindHTTPParams(queryParams);
    console.log(httpParams)
    return this.http.get(this.API_BASE_URL + '/project/getprojects', {
      params: httpParams
    });
  }

  fetchProjectsMembers(projectId: string): Observable<any> {
    return this.http.get(this.API_BASE_URL + '/Project/getprojectmembers/' + projectId);
  }

  fetchProjectsbyId(queryParams: QueryParamsModel): Observable<any> {
     console.log(queryParams)
    const httpParams: HttpParams = this.httpUtils.getFindHTTPParams(queryParams);
     console.log(httpParams)
    return this.http.get(this.API_BASE_URL + '/Project/getprojectsbyuserid', {
      params: httpParams
    });
  }

  fetchProjectActualValue(projectId: string ): Observable<any> {
     console.log(projectId)
    return this.http.get(this.API_BASE_URL + '/Project/GetActualProjectValue/'+projectId);
  }

  createProject(project: createProjectModel, userId: string): Observable<ProjectModel> {
    return this.http.post<ProjectModel>(this.API_BASE_URL + '/Project/AddProject', project, {
      params: {userId}
    });
  }

  updateProjectStatus(projectId: string, status: any): Observable<ProjectModel> {
    return this.http.put<ProjectModel>(this.API_BASE_URL + '/Project/UpdateProjectStatus/'+ projectId, {
      params: { status }
    });
  }

  updateProject(project: Update<ProjectModel>, projectId: string): Observable<ProjectModel> {
    let newProject = {
      ProjectName: project.changes.Name,
      StartDate: project.changes.StartDate?.toISOString(),
      EndDate: project.changes.EndDate?.toISOString(),
      ProjectStatus: project.changes.Status,

      ExpectedProjectValue: project.changes.ExpectedProjectValue,
      AmountPerSelectedFrequency: project.changes.AmountPerSelectedFrequency,
      CurrencySymbol: project.changes.CurrencySymbol,
      AmountFrequency: project.changes.AmountFrequency,
      IsBillable: project.changes.IsBillable,
    }
    return this.http.patch<ProjectModel>(this.API_BASE_URL + '/Project/UpdateProject/'+projectId, newProject);
  }

  deleteProject(id: string) {
    return this.http.delete(this.API_BASE_URL + '/Project/RemoveProject/' + id);
  }

  fetchProjectDashboardData(projectId: string) {
    return this.http.get(this.API_BASE_URL + `/project/report/getprojectanalyticsdata/${projectId}`)
  }
  fetchTodoDashboardData(userId : string) {
    return this.http.get(this.API_BASE_URL + '/api/todo/weekly_analytics/{UserId}', {
      params: { userId }
    });
  }

  setProjectRate(rateData: any) {
    return this.http.put(this.API_BASE_URL + '/project/addamountperuser', rateData);
  }
  

  getProjectOnboardData(){
    // this.http.get('/src/app/suite/features/shared/tours/project.json')
    // .subscribe((items: any) => {
    //   this.testOnboarding = this.onboard$.register(items)
    // })
  }
}
