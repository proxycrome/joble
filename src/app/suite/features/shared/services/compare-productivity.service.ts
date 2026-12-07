import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { BaseUrlService } from './base-url.service';
import { HttpUtilService } from './http-util.service';

@Injectable({
  providedIn: 'root'
})
export class CompareProductivityService {

  API_BASE_URL = 'api';

  constructor(
    private http: HttpClient,
    private $base: BaseUrlService,
    private httpUtils: HttpUtilService
  )
    {
      this.API_BASE_URL = this.$base.getURL();
    }


    getuserweeklycompanyactivityscore(userId: string): Observable<any> {
      return this.http.get(this.API_BASE_URL + '/todo/getuserweeklycompanyactivityscore/' + userId);
    }

    getuserweeklyglobalactivityscore(userId: string): Observable<any> {
      return this.http.get(this.API_BASE_URL + '/todo/getuserweeklyglobalactivityscore/' + userId);
    }

    getuserweeklyIndustryactivityscore(userId: string): Observable<any> {
      return this.http.get(this.API_BASE_URL + '/todo/getuserweeklyindustryactivityscore/' + userId);
    }
}
