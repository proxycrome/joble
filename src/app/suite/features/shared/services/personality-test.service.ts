import { Injectable } from '@angular/core';
import { BaseUrlService } from './base-url.service';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PersonalityTestService {
  API_BASE_URL = 'api';

constructor(
    private http: HttpClient,
    private $base: BaseUrlService,
) {
  this.API_BASE_URL = this.$base.getURL();
 }

  fetchPersonalityTestResult(userId: string): Observable<any> {
    const BaseUrl = this.removeApiFromUrl(this.API_BASE_URL)
    return this.http.get(BaseUrl + '/personality/support/personalityResult/' + userId);
  }


  removeApiFromUrl(url: string): string {
    return url.endsWith('/api') ? url.slice(0, -4) : url;
  }

}
