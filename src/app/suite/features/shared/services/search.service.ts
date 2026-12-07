import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseUrlService } from './base-url.service';
import { HttpUtilService } from './http-util.service';

@Injectable({
  providedIn: 'root'
})
export class SearchService {

  API_BASE_URL = 'api';

  constructor(private http: HttpClient, private $base: BaseUrlService, private httpUtils: HttpUtilService) {
    this.API_BASE_URL = this.$base.getURL();
  }

  globalSearch(searchTerm: string): Observable<any> {
    return this.http.get(this.API_BASE_URL + '/Project/SuperSearchProjectOrTodo/'+searchTerm);
    // return this.http.get(this.API_BASE_URL + '/Project/SuperSearchProjectOrTodo', { params: { searchParam: searchTerm } });
  }


}
