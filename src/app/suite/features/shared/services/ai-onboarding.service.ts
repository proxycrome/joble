import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { IAvatar } from '../components/stacked-avatars/stacked-avatars.component';
import { QueryParamsModel } from '../models/base/query-param.model';
import { BaseUrlService } from './base-url.service';
import { HttpUtilService } from './http-util.service';
import { UserProfile } from '../models/user/profile.model';
import { UpdateAvatarCharacterModel } from '../models/ai-models/avatar-character';
import { EmailSettingsRequest } from '../models/ai-models/email-settings';

@Injectable({
  providedIn: 'root',
})
export class AiOnboardingService {
  API_BASE_URL = 'api';
  EMAIL_BASE_URL!: string;
  BASE_URL!: string;

  private stepChangedSource = new Subject<number>();
  public readonly stepChanged$ = this.stepChangedSource.asObservable();

  private customizationChangedSource = new BehaviorSubject<number>(1);
  customizationStepChanged$ = this.customizationChangedSource.asObservable();

  private aiNameSource = new Subject<string>();
  aiName$ = this.aiNameSource.asObservable();

  constructor(
    private http: HttpClient,
    private $base: BaseUrlService,
    private httpUtils: HttpUtilService
  ) {
    this.API_BASE_URL = this.$base.getAiUrl();
    this.EMAIL_BASE_URL = this.$base.getEmailSettingsUrl();
    this.BASE_URL = this.$base.getURL();
  }

  changeStep(step: number): void {
    this.stepChangedSource.next(step);
  }

  changeCustomizationStep(step: number): void {
    this.customizationChangedSource.next(step);
  }

  // getAiName(name: string): void {
  //   this.aiNameSource.next(name);
  // }

  fetchAvatarCharacter(): Observable<any> {
    return this.http.get(this.API_BASE_URL + '/britney/get-my-character');
  }

  fetchHairStyles(): Observable<any> {
    return this.http.get(this.API_BASE_URL + '/britney/get-hair-style');
  }

  fetchGlasses(): Observable<any> {
    return this.http.get(this.API_BASE_URL + '/britney/get-glass');
  }

  updateAvatarCharacter(avatar: FormData): Observable<any> {
    return this.http.post(
      this.API_BASE_URL + '/britney/update-my-character',
      avatar
    );
  }

  saveAiName(aiName: string): void {
    localStorage.setItem('AI Name', aiName);
  }

  getAiName(): string | null {
    return localStorage.getItem('AI Name');
  }

  createOrUpdateEmailSettings(
    emailSettings: EmailSettingsRequest
  ): Observable<any> {
    return this.http.post(
      this.EMAIL_BASE_URL + '/create_or_update_email_settings',
      emailSettings
    );
  }

  verifyEmailAddress(email: any): Observable<any> {
    const body = { email_address: email };
    return this.http.post(this.EMAIL_BASE_URL + '/verify_email_address', body);
  }

  getEmailSettings(): Observable<any> {
    return this.http.get(this.EMAIL_BASE_URL + '/get_email_settings');
  }

  checkVerifyDomain(domain: string, tenantId: string): Observable<any> {
    const baseUrl = this.BASE_URL.replace(/\/api$/, '');
    return this.http.get(
      baseUrl + '/email/IsDomainVerified/' + '/' + domain + '/' + tenantId
    );
  }

  domainVerificationRequest(request: any): Observable<any> {
    return this.http.post(
      this.BASE_URL + '/identity/senddomainverificationrequestmail',
      request
    );
  }
}
