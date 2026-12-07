import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse,
} from '@angular/common/http';
// RXJS
import {
  BehaviorSubject,
  Observable,
  catchError,
  filter,
  mergeMap,
  retry,
  switchMap,
  take,
  throwError,
} from 'rxjs';
// NGRX
import { Actions } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as AuthActions from '@store/auth.store';
import { HttpUtilService } from '../services/http-util.service';
import { BaseUrlService } from '../services/base-url.service';
import { AuthService } from '../services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { CookieService } from 'ngx-cookie-service';
import * as moment from 'moment';
import { environment } from 'src/environments/environments';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  // accessToken$: Observable<any>;
  domain: string = 'api';
  isRefreshing: boolean = false;
  refreshToken$: Observable<any>;
  refreshTokenSubject: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  tenantUser: string | null;
  accessToken: string;

  constructor(
    private store$: Store,
    private httpUtils: HttpUtilService,
    private cookie$: CookieService,
    private auth$: AuthService,
    private base$: BaseUrlService,
    private toastr: ToastrService,
    private router: Router
  ) {
    this.accessToken = this.cookie$.get('token');
    this.refreshToken$ = this.store$.select(AuthActions.selectRefreshToken);
    this.auth$.$subdomain.subscribe((e) => (this.domain = e));

    this.tenantUser = localStorage.getItem('tenantUser');
    if (this.tenantUser) localStorage.removeItem('currentUser');
  }

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    // localStorage.getItem('isVerified') ||
    let verified = true;
    let isBritneyUrl = request.url.includes('britney');
    let work = request.url.includes('work-circle');
    let formatter = new Intl.DateTimeFormat('en-US', { timeZoneName: 'long' });
    let parts = formatter.formatToParts(new Date());
    let timeZone = parts.find((part) => part.type === 'timeZoneName')?.value;

    if (request.url.includes('getcompanyuserinvites')) {
      let token = this.accessToken;
      // this.accessToken$.subscribe(toke => token = toke)
      request = this.httpUtils.apendHTTPHeaders(request, token);
      return next.handle(request);
    }

    if (
      request.url.includes('GenerateToken') ||
      request.url.includes('VerifyToken') ||
      request.url.includes('CheckIfTenantExists') ||
      request.url.includes('checkifdomainexists')
    ) {
      let token = '';
      request = this.httpUtils.apendHTTPHeaders(request, token);
      request = request.clone({
        setHeaders: {
          subdomain: 'api',
        },
      });
      return next.handle(request);
    }

    if (
      this.router.url.includes('booking') ||
      this.router.url.includes('replies')
    ) {
      let token = this.accessToken;
      // this.accessToken$.subscribe(toke => token = toke)
      request = request.clone({
        setHeaders: {
          timezone: timeZone || '',
          subdomain: this.domain,
        },
      });
      request = this.httpUtils.apendHTTPHeaders(request, token);
      return next.handle(request);
    }

    if (
      request.url.includes('v1/candidates/me') ||
      request.url.includes('id/api/v1')
    ) {
      let token = this.accessToken;
      // this.accessToken$.subscribe(toke => token = toke)
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      });
      return next.handle(request);
    }

    if (request.url.includes('britney.ai.pactocoin.com')) {
      let token = this.accessToken;
      request = request.clone({
        setHeaders: {
          // Authorization: environment.aiToken,
          Authorization: `Bearer ${token}`,
          // 'Access-Control-Allow-Origin': '*',
          // 'Access-Control-Allow-Methods': 'POST, PATCH, PUT, DELETE, OPTIONS',
          // 'Access-Control-Allow-Headers': 'Origin, Content-Type, X-Auth-Token, Accept'
        },
      });
      return next.handle(request);
    }

    if (
      request.url.includes('ai.pactocoin.com') ||
      request.url.includes('ai.jobpro.app')
    ) {
      let token = this.accessToken;
      // this.accessToken$.subscribe(toke => token = toke)
      request = request.clone({
        setHeaders: {
          // Authorization: environment.aiToken,
          Authorization: `Bearer ${token}`,
        },
      });
      return next.handle(request);
    }

    if (request.url.includes('refresh-token')) {
      let token = this.accessToken;

      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
          Subdomain: this.domain,
          timezone: timeZone || '',
        },
      });
      return next.handle(request);
    }

    // if (request.url.includes('postlogin')) {
    //   let token = this.cookie$.get('token');
    //   request = request.clone({
    //     setHeaders: {
    //       Authorization: `Bearer ${token}`,
    //       Subdomain: this.domain,
    //       timezone: timeZone || '',
    //     },
    //   });
    //   return next.handle(request).pipe(
    //     catchError((error: any) => {
    //       if (error instanceof HttpErrorResponse && error.status == 401) {
    //         return this.handle401Error(request, next);
    //       }
    //       return throwError(() => error);
    //     })
    //   );;
    // }

    if (isBritneyUrl) {
      let token = this.accessToken;
      request = this.httpUtils.apendHTTPHeaders(request, token, request.url);

      // this.accessToken$.subscribe({
      //   next: token => {
      //     if (token == null) {
      //       token = localStorage.getItem('AT') || '';
      //     }

      //     // request = request.clone({
      //     //   setHeaders: {
      //     //     'subdomain': 'lll',
      //     //   }
      //     // });
      //   },
      //   error: err => { }
      // });
    }

    if (verified) {
      let token = this.accessToken;
      if (!isBritneyUrl) {
        request = this.httpUtils.apendHTTPHeaders(request, token, request.url);
      } else {
        request = this.httpUtils.apendHTTPHeaders(request, token, request.url);
      }

      if (!isBritneyUrl) {
        request = request.clone({
          setHeaders: {
            subdomain: this.domain || 'api',
            timezone: timeZone || '',
          },
        });
      }

      // this.accessToken$.subscribe({
      //   next: token => {
      //     if (token == null) {
      //       token = localStorage.getItem('AT') || '';
      //     }

      //   },
      //   error: err => { }
      // });
    }

    if (!isBritneyUrl) {
      request = request.clone({
        setHeaders: {
          subdomain: this.domain,
        },
      });
    }

    // let newReq = request.clone({ url: `http://jobpro-development.s3-website.eu-west-2.amazonaws.com${request.url}` });
    // console.log('Request being sent: ', request);
    return next.handle(request).pipe(
      catchError((error: any) => {
        if (
          error instanceof HttpErrorResponse &&
          error.status == 401 &&
          !isBritneyUrl
        ) {
          console.log(JSON.stringify(error, null, 2));
          if (
            error instanceof HttpErrorResponse &&
            error.error.Message ==
              'Company does not have an active subscription for Joble. Please contact admin'
          ) {
            this.toastr.error(
              'Company does not have an active subscription for Joble. Please contact admin',
              'Subscription Error'
            );
            document.location.href = `${this.base$.getLogoutUrl()}/auth/get-started?app=joble&redirect=${
              window.location.href
            }`;
          } else {
            return this.handle401Error(request, next);
          }
        }
        return throwError(() => error);
      })
    );
  }

  handle401Error(request: HttpRequest<any>, next: HttpHandler) {
    if (!this.isRefreshing) {
      this.isRefreshing = true;
      this.refreshTokenSubject.next(null);

      let token = this.cookie$.get('refreshToken');
      // this.refreshToken$.subscribe((tok: string) => (token = tok));

      return this.auth$.refreshToken(token).pipe(
        mergeMap((toke: any) => {
          this.isRefreshing = false;
          this.cookie$.delete('token');
          this.accessToken = toke.AccessToken;

          // this.auth$.saveToken(toke.AccessToken, toke.RefreshToken);
          setTimeout(() => {
            this.cookie$.set(
              'token',
              toke.AccessToken,
              30,
              '/',
              '.' + environment.domain
            );
          }, 1000);
          this.refreshTokenSubject.next(toke.accessToken);
          return next.handle(
            this.httpUtils.apendHTTPHeaders(request, toke.accessToken)
          );
        }),
        catchError((err) => {
          this.isRefreshing = false;
          this.toastr.error(
            'Error fetching user data, please re-login',
            'Login Error'
          );
          // let user = localStorage.getItem('currentUser') || '';
          // this.auth$.logoutToken(document.location.href);
          localStorage.clear();
          this.clearCookies();
          document.location.href = `${this.base$.getLogoutUrl()}/auth/get-started?app=joble&redirect=${
            window.location.href
          }`;
          return throwError(() => err);
        })
      );
    } else {
      console.log('called twice', request.url);

      // setTimeout(() => {
      //   this.toastr.error(
      //     'Error fetching user data, please re-login',
      //     'Login Error'
      //   );
      //   this.auth$.logoutToken(window.location.href);
      // }, 1000);
      return this.refreshTokenSubject.pipe(
        filter((token) => token !== null),
        switchMap((token) => {
          console.log(token, 'failed here');
          return next.handle(this.httpUtils.apendHTTPHeaders(request, token));
        }),
        catchError((err) => {
          console.log('called twice with error');

          if (err instanceof HttpErrorResponse && err.status === 401) {
            this.toastr.error(
              'Error fetching user data, please re-login',
              'Login Error'
            );
            this.auth$.logoutToken(document.location.href);
          }
          return throwError(() => console.log(err));
        })
      );
    }
  }

  clearCookies() {
    this.cookie$.delete('token', '/', '.' + environment.domain);
    this.cookie$.delete('refreshToken', '/', '.' + environment.domain);
    this.cookie$.delete('subdomain', '/', '.' + environment.domain);
    this.cookie$.delete('AccountType', '/', '.' + environment.domain);
  }
}
