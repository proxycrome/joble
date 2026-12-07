import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { IAvatar } from '../components/stacked-avatars/stacked-avatars.component';
import { QueryParamsModel } from '../models/base/query-param.model';
import { BaseUrlService } from './base-url.service';
import { HttpUtilService } from './http-util.service';
import { UserProfile, userProfileModel } from '../models/user/profile.model';
import { environment } from 'src/environments/environments';
import { updateProfileModel } from '../models/user/user.model';
import { QueryResponse } from '../models/base/query-results.modet';
import { UserSkill } from '../models/skill/user-skill';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  API_BASE_URL = 'api';

  constructor(
    private http: HttpClient,
    private $base: BaseUrlService,
    private httpUtils: HttpUtilService
  ) {
    this.API_BASE_URL = this.$base.getURL();
  }

  searchUsers(queryParams: QueryParamsModel): Observable<any> {
    const httpParams = this.httpUtils.getFindHTTPParams(queryParams);
    console.log(httpParams);
    return this.http.get(this.API_BASE_URL + '/Identity/GetAllUsers', {
      params: httpParams,
    });
  }

  fetchUsers(queryParams: QueryParamsModel): Observable<any> {
    const httpParams = this.httpUtils.getFindHTTPParams(queryParams);
    console.log(httpParams);
    return this.http.get(this.API_BASE_URL + '/Identity/GetAllUsers', {
      params: httpParams,
    });
  }

  fetchTenantUsers(tenantId: string): Observable<any> {
    return this.http.get(this.API_BASE_URL + '/Tenant/GetTenantUsers', {
      params: { tenantId },
    });
  }

  fetchTenantTeamMembers(nameParam: string): Observable<any> {
    return this.http.get(this.API_BASE_URL + '/Identity/GetTeamMembers', {
      params: { nameParam },
    });
  }

  inviteUser(userData: any): Observable<any> {
    return this.http.post(
      this.API_BASE_URL + '/Identity/ProcessInvitedUser',
      userData
    );
  }

  getUserbyId(id: string): Observable<any> {
    return this.http.get(
      this.API_BASE_URL + `/Identity/GetUserProfileById/${id}`
    );
  }

  getUserPackages(id: string): Observable<any> {
    return this.http.get(
      this.API_BASE_URL + `/Identity/GetUserAppPermissions?userId=${id}`
    );
  }

  // getUserProfile(userId: string): Observable<any> {
  //   return this.http.get(this.API_BASE_URL + `/jopprouseradmin/get-user-profile/${userId}`);
  //   // return this.http.post(this.API_BASE_URL + `/jobcrmproject/userProfile`, {}, {
  //   //   params: { userId }
  //   // });
  // }

  getUserProfile(userId: string): Observable<any> {
    return this.http.get(
      this.API_BASE_URL + `/Identity/GetUserProfileById/${userId}`
    );
  }

  getUserProfileJobId(): Observable<any> {
    return this.http.get(environment.profile);
  }

  updateUserProfile(userData: UserProfile, userType: string): Observable<any> {
    // let _userData = {
    //   UserId: userData.UserId,
    //   FullName: userData.FullName,
    //   PhoneNumber: userData.PhoneNumber,
    //   Address: userData.Address,
    //   ZipCode: userData.ZipCode,
    //   CountryCode: userData.CountryCode,
    //   Country: userData.Country,
    //   TimeZone: userData.TimeZone,
    //   State: userData.State,
    //   Bio: userData.Bio,
    //   ProfilePicture: userData.ProfilePicture,
    //   InternalOrExternal: userData.InternalOrExternal,

    // }

    return this.http.put(
      this.API_BASE_URL + `/JopProUserAdmin/update-user-profile`,
      userData
    );
    // return this.http.post(this.API_BASE_URL + `/jobcrmproject/update-user`, userData, {
    //   params: { UserType: userType }
    // });
  }

  saveUserSkills(payload: any): Observable<any> {
    return this.http.post(
      this.API_BASE_URL + `/user/addorupdateskills`,
      payload
    );
  }

  getUserSkills(userid: string): Observable<QueryResponse<UserSkill[]>> {
    return this.http.get<QueryResponse<UserSkill[]>>(
      this.API_BASE_URL + `/user/getuserskills?userId=${userid}`
    );
  }

  addUpdateLocalization(payload: any): Observable<any> {
    return this.http.post<any>(this.API_BASE_URL + `/admin/addorupdatelocalizations`, payload)
  }

  getLocalization(userid: string): Observable<any> {
    return this.http.get<any>(this.API_BASE_URL + `/admin/getlocalizationdetails?userId=${userid}`)
  }

  updateCurrentUser(formdata: FormData): Observable<any> {
    return this.http.put(
      this.API_BASE_URL + `/jopprouseradmin/update-user-profile`,
      formdata
    );
  }

  // Notifiers

  selectedTeamMemberAvatars = new BehaviorSubject<IAvatar[]>([]);
  $selectedTeamMemberAvatars = this.selectedTeamMemberAvatars.asObservable();

  updateSelectedTeamMemberAvatars(avatars: IAvatar[]) {
    this.selectedTeamMemberAvatars.next(avatars);
  }

  selectedExternalMemberAvatars = new BehaviorSubject<string[]>([]);
  $selectedExternalMemberAvatars =
    this.selectedExternalMemberAvatars.asObservable();

  updateSelectedExternalMemberAvatars(emails: string[]) {
    this.selectedExternalMemberAvatars.next(emails);
  }

  selectedTeamAvatars = new BehaviorSubject<IAvatar[]>([]);
  $selectedTeamAvatars = this.selectedTeamAvatars.asObservable();

  updateSelectedTeamAvatars(avatars: IAvatar[]) {
    this.selectedTeamAvatars.next(avatars);
  }
}
