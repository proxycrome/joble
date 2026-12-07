import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { throwError } from 'rxjs';
import { environment } from 'src/environments/environments';

@Injectable({
  providedIn: 'root',
})
export class BaseUrlService {
  // BASE_URL = 'https://zarttechapplication-env.pactocoin.com/api';
  // BASE_URL = 'https://localhost.pactocoin.com/api';
  // BASE_URL = "https://api.jobpro.app/api";
  // BASE_URL = 'https://jobpro.pactocoin.com/api';
  // BASE_URL = 'https://staging.jobpro.app/api';
  // BASE_URL = "https://web.jobpro.app/api";
  BASE_URL = environment.API_BASE_URL;
  SIGNALR_BASE_URL = environment.SIGNALR_BASE_URL;

  JOBID_BASE_URL = environment.API_JOB_ID_BASE_URL;

  // CHAT_BASE_URL = "https://chats.jobpro.app/api/v1";
  CHAT_BASE_URL = environment.API_CHAT_BASE_URL;
  // CHAT_BASE_URL = "http://localhost:9000/api/v1";

  // AI BASE URL
  AI_BASE_URL = environment.AI_BASE_URL;
  // JOBID_BASE_URL = 'https://api.pactocoin.com/id/api/v1';
  // AI_BASE_URL = 'https://ai.pactocoin.com/api/v0/docs'

  EMAIL_SETTINGS_BASE_URL = environment.EMAIL_SETTINGS_BASE_URL;

  private SOURCE_ACL = environment.DATA_SOURCE_ACL;

  // PRODUCTION
  // private HOST_NAME = "jobpro.app";
  // private LOGIN_URL = `https://${this.HOST_NAME}`;

  // STAGING
  // private HOST_NAME = "pactocoin.com";
  // private LOGIN_URL = `https://${this.HOST_NAME}`;

  // PRODUCTION
  private HOST_NAME = environment.domain;
  private LOGIN_URL = `https://${this.HOST_NAME}`;

  // LOCAL
  // private HOST_NAME = 'localhost:42332';
  // private LOGIN_URL = `http://${this.HOST_NAME}`;

  constructor(private router: Router) {}

  getURL() {
    return this.BASE_URL;
  }

  getLoginURL() {
    return this.LOGIN_URL;
  }

  getHostName() {
    return this.HOST_NAME;
  }

  getSourceACL() {
    return this.SOURCE_ACL;
  }

  getAppOnSubdomain(subdomain: string, appName: string) {
    // LOCAL
    // return `http://localhost:42332/suite/pkg/project/company-dashboard`;

    // PRODUCTION
    if (appName == 'id')
      return `https://${subdomain}.${appName}.${this.getHostName()}/#/main/individual/profile`;
    else if (appName)
      return `https://${subdomain}.${appName}.${this.getHostName()}`;
    else return `https://${subdomain}.${this.getHostName()}/dashboard`;
  }

  getIFrameOnSubdomain(subdomain: string, appName: string) {
    // LOCAL
    // return `http://localhost:42332/iframe.html`;

    // PRODUCTION
    if (appName)
      return `https://${subdomain}.${appName}.${this.getHostName()}/index.html`;
    return `https://${subdomain}.${this.getHostName()}/index.html`;
  }

  getRTCAppOnSubdomain(subdomain: string, appName: string) {
    // LOCAL
    // return `http://localhost:42332/suite/pkg/project/company-dashboard`;

    // PRODUCTION
    if (appName) return `https://${subdomain}.${appName}.${this.getHostName()}`;
    return `${subdomain}`;
  }

  getRTCIFrameOnSubdomain() {
    // LOCAL
    // return `http://localhost:42332/iframe.html`;

    // PRODUCTION
    return `${environment.webrtc}/index.html`;
  }

  getAppNameRegex(appName: string) {
    // LOCAL
    // return `http://localhost:42332`;

    // STAGING
    // return `https:\/\/\..*\.${appName}\.pactocoin\.com`;

    // PRODUCTION
    return `https:\/\/\..*\.${appName}\.jobpro\.app`;
  }

  getLogoutUrl() {
    //  LOCAL
    if (!environment.production) {
      return `//localhost:4200`;
    }

    // STAGING
    // return `https://pactocoin.com`;

    // PRODUCTION
    return `//${environment.domain}`;
  }

  handleError = (error: HttpErrorResponse) => {
    if (error.status == HttpStatusCode.Unauthorized)
      window.location.replace(this.getLogoutUrl());
    // this.router.navigateByUrl(this.getLogoutUrl())

    return throwError(error);
  };

  getAiUrl() {
    return this.AI_BASE_URL;
  }

  getEmailSettingsUrl() {
    return this.EMAIL_SETTINGS_BASE_URL;
  }
}
