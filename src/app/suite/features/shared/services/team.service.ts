import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { QueryParamsModel } from '../models/base/query-param.model';
import { BaseUrlService } from './base-url.service';
import { HttpUtilService } from './http-util.service';
import { TeamModel, createTeamModel } from '../models/team/team.model';

@Injectable({
  providedIn: 'root',
})
export class TeamService {
  API_BASE_URL = 'api';

  constructor(
    private http: HttpClient,
    private $base: BaseUrlService,
    private httpUtils: HttpUtilService
  ) {
    this.API_BASE_URL = this.$base.getURL();
  }

  fetchTeams(queryParams: QueryParamsModel): Observable<any> {
    const httpParams = this.httpUtils.getFindHTTPParams(queryParams);
    console.log(httpParams);
    return this.http.get(this.API_BASE_URL + '/TeamSheet/GetAllTeams', {
      params: {
        PageNumber: queryParams.pageNumber,
        PageSize: queryParams.pageSize,
      },
    });
  }

  createTeam(team: createTeamModel): Observable<TeamModel> {
    return this.http.post<TeamModel>(
      this.API_BASE_URL + '/TeamSheet/CreateTeam',
      team
    );
  }

  deleteTeam(teamId: string): Observable<any> {
    return this.http.delete(
      this.API_BASE_URL + '/TeamSheet/DeleteTeam/' + teamId
    );
  }
}
