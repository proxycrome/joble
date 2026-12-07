import {
  HttpParams,
  HttpHeaders,
  HttpRequest,
  HttpClient,
  HttpErrorResponse,
  HttpStatusCode,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { QueryParamsModel } from '../models/base/query-param.model';
import { Observable, catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class HttpUtilService {
  constructor(private router: Router, private http: HttpClient) {}

  getFindHTTPParams(queryParams: QueryParamsModel): HttpParams {
    return (
      new HttpParams()
        // .set('lastNamefilter', queryParams.filter)
        // .set('sortOrder', queryParams.sortOrder)
        // .set('sortField', queryParams?.sortField?.toString() || '')
        .set('StartDate', queryParams?.startDate?.toString() || '')
        .set('EndDate', queryParams?.endDate?.toString() || '')
        .set('Search', queryParams?.search?.toString() || '')
        .set('PageNumber', queryParams.pageNumber.toString())
        .set('PageSize', queryParams.pageSize.toString())
        .set('Recent', queryParams?.recent?.toString() || false)
        .set('Oldest', queryParams?.oldest?.toString() || false)
        .set(
          'AlphabeticalOrder',
          queryParams?.alphabeticalOrder?.toString() || false
        )
        .set('statusParam', queryParams?.statusParam?.toString() || '')
        .set('app', queryParams?.app?.toString() || '')
        .set('meMode', queryParams?.meMode?.toString() || false)
        .set(
          'strictStartDate',
          queryParams?.strictStartDate?.toString() || true
        )
    );
  }

  getHTTPHeaders(): HttpHeaders {
    let result = new HttpHeaders();
    result = result.set('Content-Type', 'application/json');
    return result;
  }

  apendHTTPHeaders(
    request: HttpRequest<any>,
    token: string,
    url?: string
  ): HttpRequest<any> {
    if (url?.includes('/v0/britney')) {
      return request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
          // 'Access-Control-Allow-Origin': '*',
          // 'Access-Control-Allow-Methods': 'POST, PATCH, PUT, DELETE, OPTIONS',
          // 'Access-Control-Allow-Headers': 'Origin, Content-Type, X-Auth-Token, Accept'
        },
      });
    } else {
      const headers: any = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, PATCH, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers':
          'Origin, Content-Type, X-Auth-Token, Accept',
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      return request.clone({
        setHeaders: headers,
      });
    }
  }

  get(url: string, params: any = {}): Observable<any> {
    return this.http.get(url, { params }).pipe(catchError(this.handleError));
  }

  post(url: string, body: any, params: any = {}): Observable<any> {
    return this.http
      .post(url, body, { params })
      .pipe(catchError(this.handleError));
  }

  put(url: string, body: any = {}, params: any = {}): Observable<any> {
    return this.http
      .put(url, body, { params })
      .pipe(catchError(this.handleError));
  }

  patch(url: string, body: any = {}, params: any = {}): Observable<any> {
    return this.http
      .patch(url, body, { params })
      .pipe(catchError(this.handleError));
  }

  delete(url: string, params: any = {}): Observable<any> {
    return this.http.delete(url, { params }).pipe(catchError(this.handleError));
  }

  handleError = (error: HttpErrorResponse) => {
    if (error.status == HttpStatusCode.Unauthorized)
      this.router.navigate(['/auth/get-started?app=joble']);

    return throwError(error);
  };
}
