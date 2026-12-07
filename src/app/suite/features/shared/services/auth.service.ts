import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { BehaviorSubject, Observable, catchError, of, throwError } from "rxjs";
import {
  createTenantModel,
  GoogleSigninModel,
  MicrosoftSigninModel,
  SigninModel,
  UserModel,
  ForgotPasswordModel,
  UnemployedUserModel,
  createUnemployedModel,
  UnemployedSigninModel,
  initInvite,
  registerNewInvite,
  usertoCompany,
  toggleActivityPayload,
} from "../models/user/user.model";
import { BaseUrlService } from "./base-url.service";
// import { WINDOW } from '../../../../../app/window.providers';

import * as AuthActions from "@store/auth.store";
import * as ProjectActions from "@store/project.store";
import * as SprintActions from "@store/sprint.store";
import * as TodoActions from "@store/todo.store";
import * as ProjectReportActions from "@store/project-report.store";
import * as SprintReportActions from "@store/sprint-report.store";
import { Store } from "@ngrx/store";
import { Update } from "@ngrx/entity";
import { CookieService } from "ngx-cookie-service";

@Injectable({
  providedIn: "root",
})
export class AuthService {
  API_BASE_URL = "";

  initialGooglePayload: GoogleSigninModel = new GoogleSigninModel();
  initialMicrosoftPayload: MicrosoftSigninModel = new MicrosoftSigninModel();

  subdomain = new BehaviorSubject<string>("");
  $subdomain = this.subdomain.asObservable();

  signUpType = new BehaviorSubject<string>("");
  $signUpType = this.signUpType.asObservable();

  googlePayload = new BehaviorSubject<GoogleSigninModel>(
    this.initialGooglePayload
  );
  $googlePayload = this.googlePayload.asObservable();

  microsoftPayload = new BehaviorSubject<MicrosoftSigninModel>(
    this.initialMicrosoftPayload
  );
  $microsoftPayload = this.microsoftPayload.asObservable();
  user: Observable<UserModel | undefined | null>;

  generic = new BehaviorSubject<boolean>(false);
  $generic = this.generic.asObservable();

  constructor(
    // @Inject(WINDOW) private window: Window,
    private store$: Store,
    private http: HttpClient,
    private $base: BaseUrlService,
    private cookie$: CookieService
  ) {
    this.API_BASE_URL = this.$base.getURL();
    this.user = this.store$.select(AuthActions.selectCurrentUser);
  }

  // Authentication/Authorization
  login(credentials: SigninModel): Observable<UserModel> {
    let data = {
      Email: credentials.Email,
      Password: credentials.Password,
      RememberMe: credentials.RememberMe,
    };
    return this.http.post<UserModel>(
      this.API_BASE_URL + "/Identity/AuthenticateUser",
      data
    );
  }

  logoutUser(): Observable<any> {
    console.log("i call", this.API_BASE_URL);
    return this.http.post(this.API_BASE_URL + `/identity/logout`, {});
  }

  unemployedLogin(
    credentials: UnemployedSigninModel
  ): Observable<UnemployedUserModel> {
    let data = {
      Email: credentials.Email,
      Password: credentials.Password,
      RememberMe: credentials.RememberMe,
    };
    return this.http.post<UnemployedUserModel>(
      this.API_BASE_URL + "/Identity/AuthenticateUser",
      data
    );
  }

  initTenantReg(email: string): Observable<UserModel> {
    let query = { adminEmail: email };
    return this.http.post<UserModel>(
      this.API_BASE_URL + "/Tenant/InitializeTenantRegistration",
      {},
      { params: query }
    );
  }

  initInvitedUser(payload: initInvite): Observable<any> {
    let query = {
      email: payload.email,
      tenantId: payload.tenantId,
      application: payload.application,
      companyEmail: payload.companyEmail,
    };
    return this.http.post<any>(
      this.API_BASE_URL + "/Identity/InitializeInvitedUser",
      {},
      { params: query }
    );
  }

  // initUnemployedReg(email: string): Observable<UnemployedUserModel> {
  initUnemployedReg(email: string): Observable<any> {
    let query = { email: email };
    return this.http.post<any>(
      this.API_BASE_URL + "/Identity/InitializeEmailVerificationUserSignup",
      {},
      { params: query }
    );
  }

  verifyOTP(otp: string, adminEmail: string): Observable<UserModel> {
    let data = {
      Identifier: adminEmail,
      IdentifierType: "Email",
      Token: otp,
    };
    return this.http.post<UserModel>(
      this.API_BASE_URL + "/OTP/VerifyToken",
      data
    );
  }

  verifyPhoneOTP(data: any): Observable<any> {
    return this.http.post<any>(this.API_BASE_URL + "/OTP/VerifyToken", data);
  }

  verifyToken(data: any): Observable<any> {
    return this.http.post<any>(this.API_BASE_URL + "/OTP/VerifyToken", data);
  }

  updateDomain(domain: any): Observable<any> {
    return this.http.post<any>(
      this.API_BASE_URL +
        `/identity/addlastaccessedworkspace?subdoamin=${domain}`,
      {}
    );
  }

  generateOTP(tokenType: any, data: any): Observable<any> {
    return this.http.post<any>(
      this.API_BASE_URL + `/OTP/GenerateToken?tokenType=${tokenType}`,
      data
    );
  }

  getUserOnlineStatus(): Observable<any> {
    return this.http.get<any>(
      this.API_BASE_URL + `/identity/getuseronlinestatus`
    );
  }

  updateUserOnlineStatus(status: string): Observable<any> {
    return this.http.post<any>(
      this.API_BASE_URL + `/identity/addorupdateuseronlinestatus`,
      {},
      { params: { status: status } }
    );
  }

  verifyUnemployedOTP(
    otp: string,
    email: string
  ): Observable<UnemployedUserModel> {
    let data = {
      Identifier: email,
      IdentifierType: "Email",
      Token: otp,
    };
    return this.http.post<UnemployedUserModel>(
      this.API_BASE_URL + "/OTP/VerifyToken",
      data
    );
  }

  registerTenant(tenant: createTenantModel): Observable<UserModel> {
    return this.http.post<UserModel>(
      this.API_BASE_URL + "/Tenant/RegisterTenant",
      tenant
    );
  }

  registerUnemployed(
    unemployed: createUnemployedModel
  ): Observable<UnemployedUserModel> {
    return this.http.post<UnemployedUserModel>(
      this.API_BASE_URL + "/Identity/UserSignup",
      unemployed
    );
  }

  registerInvite(payload: registerNewInvite): Observable<any> {
    return this.http.post<any>(
      this.API_BASE_URL + "/Identity/processInvitedUser",
      payload
    );
  }

  addUsertoCompany(payload: usertoCompany): Observable<any> {
    let query = {
      email: payload.email,
      role: payload.role,
      CompanyID: payload.CompanID,
    };
    return this.http.post<any>(
      this.API_BASE_URL + "/Identity/AddUserToCompany",
      {},
      { params: query }
    );
  }

  getUserCompanies(): Observable<any> {
    return this.http.get<any>(this.API_BASE_URL + `/Identity/getusercompanies`);
    // .pipe(
    //   catchError((err) => this.$base.handleError(err))
    // )
  }

  initForgottenPassword(email: string): Observable<UserModel> {
    return this.http.post<UserModel>(
      this.API_BASE_URL +
        `/Identity/ForgotPassword_RequestVerification?email=${email}`,
      null
    );
  }

  initResetOTPresend(email: string): Observable<UserModel> {
    return this.http.post<UserModel>(
      this.API_BASE_URL +
        `/Identity/ForgotPassword_RequestVerification?email=${email}`,
      null
    );
  }

  initRegisterOTPresend(adminEmail: string): Observable<UserModel> {
    return this.http.post<UserModel>(
      this.API_BASE_URL +
        `/Identity/ForgotPassword_RequestVerification?email=${adminEmail}`,
      null
    );
  }

  verifyForgottenPasswordOTP(
    otp: string,
    adminEmail: string
  ): Observable<UserModel> {
    let data = {
      Identifier: adminEmail,
      IdentifierType: "Email",
      Token: otp,
    };
    return this.http.post<UserModel>(
      this.API_BASE_URL + "/Identity/VerifyForgotPasswordRequest",
      data
    );
  }

  verifyForgotPasswordOTP(email: string, otp: string): Observable<UserModel> {
    return this.http.post<UserModel>(
      this.API_BASE_URL +
        `/Identity/VerifyForgotPasswordRequest?email=${email}&verificationCode=${otp}`,
      null
    );
  }

  resetPassword(email: string, newPassword: string): Observable<UserModel> {
    return this.http.post<UserModel>(
      this.API_BASE_URL +
        `/Identity/ResetPassword?email=${email}&newPassword=${newPassword}`,
      null
    );
  }

  changePassword(payload: any): Observable<any> {
    return this.http.put<any>(
      this.API_BASE_URL + `/Identity/changepassword`,
      payload
    );
  }

  addEmailtoWaitingList(data: any): Observable<any> {
    return this.http.post<any>(
      this.API_BASE_URL + `/Identity/AddEmailToWaitingList`,
      data
    );
  }

  getCountryList(): Observable<any> {
    return this.http.post<any>(
      this.API_BASE_URL + `/Identity/GetCountries`,
      null
    );
  }

  subdomainCheck(subdomain: string): Observable<any> {
    return this.http.get<any>(
      this.API_BASE_URL + `/Tenant/GetTenant/${subdomain}`
    );
  }

  tenantCheck(subdomain: string): Observable<any> {
    // return this.http.get<any>(
    //   this.API_BASE_URL + `/Tenant/CheckIfTenantExists?subdomain=${subdomain}`
    // );
    return this.http.get<any>(
      this.API_BASE_URL + `/Tenant/checkifdomainexists?subdomain=${subdomain}`
    );
  }

  postLogin(): Observable<any> {
    return this.http.post<any>(
      this.API_BASE_URL + `/identity/postlogin?app=${"joble"}`,
      {}
    );
  }

  updateSignUpType(type: string, payload: GoogleSigninModel) {
    this.signUpType.next(type);
    if (type == "google") {
      this.googlePayload.next(payload);
    }
    // if (type == 'microsoft') {
    // this.googlePayload.next(payload);
    // }
  }

  updateMicroSignUp(type: string, payload: MicrosoftSigninModel) {
    this.signUpType.next(type);
    if (type == "microsoft") {
      this.microsoftPayload.next(payload);
    }
  }

  refreshToken(token: string): Observable<any> {
    return this.http
      .post<any>(this.API_BASE_URL + `/Identity/refresh-token`, {
        RefreshToken: token,
      })
      .pipe(catchError((err) => this.errorHandler(err)));
  }

  errorHandler(error: HttpErrorResponse) {
    return throwError(error.message || "Server Error");
  }

  updateCompanyLogo(): Observable<any> {
    let userid: string = "";
    this.user.subscribe((user) => (userid = user?.Id || ""));
    return this.http.get<any>(
      this.API_BASE_URL + `/identity/getcompanypresignedurl?userId=${userid}`
    );
  }

  saveToken(token: string, refresh: string) {
    let userid: string = "";
    this.user.subscribe((user) => (userid = user?.Id || ""));
    // let tok = entities[authState?.ids[0]]?.RefreshToken

    let store = JSON.parse(localStorage.getItem("currentUser") || "");
    let storeToken = store;
    storeToken.entities[userid].AccessToken = token;
    storeToken.entities[userid].RefreshToken = refresh;
    console.log(token, refresh);
    console.log(store);
    let updater: Update<UserModel> = {
      id: userid,
      changes: {
        RefreshToken: refresh,
        AccessToken: token,
      },
    };
    this.store$.dispatch(AuthActions.updateLogin({ update: updater }));
    // localStorage.setItem('currentUser',  store)
  }

  saveLogo(pic: string) {
    let store: any;
    this.store$
      .select(AuthActions.selectCurrentUser)
      .subscribe((sto) => (store = JSON.parse(JSON.stringify(sto))));

    if (store) {
      store.userCompany.tenant.LogoUrl = pic;
      console.log(store);
      let updater: Update<UserModel> = {
        id: store.Id,
        changes: store,
      };
      this.store$.dispatch(AuthActions.updateLogin({ update: updater }));
      this.generic.next(true);
    }
  }

  updateGeneric(data: boolean) {
    this.generic.next(data);
  }

  private handleError<T>(operation = "operation", result?: any) {
    return (error: any): Observable<any> => {
      // TODO: send the error to remote logging infrastructure
      console.error(error); // log to console instead

      // Let the app keep running by returning an empty result.
      return of(result);
    };
  }

  googleSignIn(data: any): Observable<any> {
    return this.http.post(this.API_BASE_URL + "/Identity/GoogleAuth", data);
  }

  getCompanySubscriptionStatus(app: string): Observable<any> {
    return this.http
      .get(
        this.API_BASE_URL +
          `/subscription/getcompanysubscriptionstatus?app=${app}`
      )
      .pipe(catchError((err) => this.$base.handleError(err)));
  }

  getIndividualSubscriptionStatus(app: string): Observable<any> {
    return this.http
      .post(
        this.API_BASE_URL +
          `/subscription/sendfreetrialendnotification?app=${app}`,
        {}
      )
      .pipe(catchError((err) => this.$base.handleError(err)));
  }

  setupTwoFA(query: any): Observable<any> {
    return this.http
      .post(
        this.API_BASE_URL + `/setup2fa/setup-2fa`,
        {},
        { params: { ...query } }
      )
      .pipe(catchError((err) => this.$base.handleError(err)));
  }

  enableTwoFA(payload: any): Observable<any> {
    return this.http
      .post(this.API_BASE_URL + `/setup2fa/enable-2fa`, payload)
      .pipe(catchError((err) => this.$base.handleError(err)));
  }

  disableTwoFA(): Observable<any> {
    return this.http
      .post(this.API_BASE_URL + `/setup2fa/disable-2fa`, null)
      .pipe(catchError((err) => this.$base.handleError(err)));
  }

  testgoogleSignIn(): Observable<any> {
    return this.http.post(this.API_BASE_URL + "/Identity/GoogleAuth", {
      GoogleAuthId: "110541376164890126645",
      Email: "mohassan123890@gmail.com",
      GoogleAuthToken:
        "eyJhbGciOiJSUzI1NiIsImtpZCI6ImQyNWY4ZGJjZjk3ZGM3ZWM0MDFmMDE3MWZiNmU2YmRhOWVkOWU3OTIiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJhY2NvdW50cy5nb29nbGUuY29tIiwiYXpwIjoiNzA2NjE2OTcxMjg3LWQ1dGpkNnBzcTVzbWxzamZqNjFtODJjdnEzZzduOXNyLmFwcHMuZ29vZ2xldXNlcmNvbnRlbnQuY29tIiwiYXVkIjoiNzA2NjE2OTcxMjg3LWQ1dGpkNnBzcTVzbWxzamZqNjFtODJjdnEzZzduOXNyLmFwcHMuZ29vZ2xldXNlcmNvbnRlbnQuY29tIiwic3ViIjoiMTEwNTQxMzc2MTY0ODkwMTI2NjQ1IiwiZW1haWwiOiJtb2hhc3NhbjEyMzg5MEBnbWFpbC5jb20iLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwiYXRfaGFzaCI6IlE1YzFjRXlQcUwzUmU4VDN0M3RPaXciLCJuYW1lIjoiTW9oYW1tZWQgSGFzc2FuIiwicGljdHVyZSI6Imh0dHBzOi8vbGgzLmdvb2dsZXVzZXJjb250ZW50LmNvbS9hL0FHTm15eFloeWFPcC1YRzRERUl2amVzRTZfX19SZlNqVFhsdjZfTEJXS3BhPXM5Ni1jIiwiZ2l2ZW5fbmFtZSI6Ik1vaGFtbWVkIiwiZmFtaWx5X25hbWUiOiJIYXNzYW4iLCJsb2NhbGUiOiJlbiIsImlhdCI6MTY3Nzc1NjEzNywiZXhwIjoxNjc3NzU5NzM3LCJqdGkiOiJiNWJkZWU3MzZhZDk3ZWJmZjNkMGJhZjZiYTZjYThkZTU1YjY5M2I1In0.ZVlsHkH4apzEfsiXfLuUqiX8iggwltyE8UtPkEmx6EPHeyVY_LqluP49ACv5RMYuK1IRAm48RWq11ApZJdrukcThZTpHG2vJRSDFkjZpWOlm1bJtTIe3T15RZ4yc4M2In-YJ11uinMb-zFJYYBHMqeVIlxAqzqPG76v-Fdx8nVa45fL0v4qFt4DZXDLUZbTYjiApKGC8z_nUDXWZaVXxpLBiM7_SEjJSeMHSJirpFYK1GgDCisMG2LHl-BRD7_zMP3Y09lMRtgzzRIxSEke3Bbo9nfhl9n-4rshUgq6KMJ9LOiO0elmIpSw0yn0Y2Eng3_klBb0KqnFtaDX2mSOz4Q",
    });
  }
  microsoftSignIn(data: any): Observable<any> {
    return this.http.post(this.API_BASE_URL + "/Identity/MicrosoftAuth", data);
  }

  toggleActivity(payload: toggleActivityPayload): Observable<any> {
    return this.http.put(
      this.API_BASE_URL + `/activity/activitysettings`,
      payload
    );
  }

  getActivity(): Observable<any> {
    return this.http.get(this.API_BASE_URL + `/activity/getactivitysettings`);
  }

  logout() {
    // document.location.href = `${this.$base.getLogoutUrl()}/auth/get-started?app=joble`;
    // window.location.replace(`${this.$base.getLogoutUrl()}/auth/get-started?app=joble`)
    this.cookie$.deleteAll();
    localStorage.clear();
    if (indexedDB) indexedDB.deleteDatabase("NGRX Storage");
    this.store$.dispatch(AuthActions.logoutUser());
  }

  logoutToken(url: string) {
    localStorage.clear();
    if (indexedDB) indexedDB.deleteDatabase("NGRX Storage");
    this.cookie$.deleteAll();
    this.store$.dispatch(AuthActions.logoutToken({ url: url }));
    document.location.href = `${this.$base.getLogoutUrl()}/auth/get-started?app=joble&redirect=${url}`;
  }

  clearStore() {
    this.store$.dispatch(ProjectActions.clearProjects());
    this.store$.dispatch(SprintActions.clearSprints());
    this.store$.dispatch(TodoActions.clearTodos());
    this.store$.dispatch(ProjectActions.clearProjects());
    this.store$.dispatch(SprintActions.clearSprints());
  }

  get isVerified() {
    return localStorage.getItem("isVerified");
  }
}
