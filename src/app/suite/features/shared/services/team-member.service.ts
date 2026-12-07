import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { QueryParamsModel } from '../models/base/query-param.model';
import { BaseUrlService } from './base-url.service';
import { HttpUtilService } from './http-util.service';
import { TeamMemberModel, companyUserInviteStatus } from '../models/team/team-member.model';

@Injectable({
  providedIn: 'root'
})
export class TeamMemberService {
  invited: BehaviorSubject<any> = new BehaviorSubject<any>('')
  $invited = this.invited.asObservable()
  
  API_BASE_URL = 'api';
  JOBID_API_BASE_URL = 'api';

  constructor(private http: HttpClient, private $base: BaseUrlService, private httpUtils: HttpUtilService) {
    this.API_BASE_URL = this.$base.getURL();
    this.JOBID_API_BASE_URL = this.$base.JOBID_BASE_URL;
  }

  fetchTeamMembers(queryParams: QueryParamsModel): Observable<any> {
    const httpParams = this.httpUtils.getFindHTTPParams(queryParams);
     console.log(httpParams)
    return this.http.get(this.API_BASE_URL + '/TeamSheet/GetAllTeamMembers');
  }

  fetchTeamMembersByTeamId(teamId: string): Observable<any> {
    return this.http.get(this.API_BASE_URL + '/TeamSheet/GetTeamMembers/'+teamId);
  }
  
  deleteTeamMember(teamMemberId: string): Observable<any> {
    return this.http.delete(this.API_BASE_URL + '/TeamSheet/RemoveTeamMember/' +teamMemberId)
  }

  loadTeamMembers() {
    return this.httpUtils.get(this.API_BASE_URL + '/Identity/GetTeamMembers');
  }

  loadTeamMembersWithSkills() {
    return this.httpUtils.get(this.JOBID_API_BASE_URL + `/candidates/team_members?paginate=false`)
  }

  getInvitedMembers(tenantId: string, status: companyUserInviteStatus): Observable<any>{
    // const httpParams: HttpParams = this.httpUtils.getFindHTTPParams(queryParams);
    //  console.log(httpParams)
    return this.http.get(this.API_BASE_URL + `/tenant/getcompanyuserinvites/${tenantId}?companyUserInviteStatus=${status}`,{
      headers: {'subdomain': 'api'}
    })
  }

  addExternalteammembers(post: any) {
    return this.http.post(this.API_BASE_URL + '/teamsheet/addexternalteammembers', post);
  }

  inviteExternalUsers(post: any) {
    return this.http.post(this.API_BASE_URL + '/teamsheet/inviteexternalusers', post);
  }
}
