// Angular
import { Inject, Injectable } from "@angular/core";
import { NavigationEnd, Router } from "@angular/router";
// RxJS
import { catchError, exhaustMap, filter, map, mergeMap, switchMap, take, tap, withLatestFrom } from 'rxjs/operators';
import { defer, Observable, of, throwError } from 'rxjs';
// NGRX
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Action, select, Store } from '@ngrx/store';

import { AppState } from "@store/index";
import * as AuthActions from '@store/auth.store';
import { environment } from "src/environments/environments";
import { AuthService } from "src/app/suite/features/shared/services/auth.service";
import { BaseUrlService } from "src/app/suite/features/shared/services/base-url.service";
import { DOCUMENT } from "@angular/common";
import { CookieService } from "ngx-cookie-service";

@Injectable()

export class AuthEffects {

    logout$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.logoutUser),
            exhaustMap(() =>
                this.auth.logoutUser().pipe(
                    map(take => {
                        localStorage.clear();
                        this.clearCookies()
                        this.document.location.href = `${this._url.getLogoutUrl()}/auth/get-started?app=joble`;
                        return AuthActions.logoutSuccess()
                    }),
                    catchError(err => {
                        this.clearCookies()
                        this.document.location.href = `${this._url.getLogoutUrl()}/auth/get-started?app=joble`
                        return of(AuthActions.logoutFailure({ err }))
                    }))
            ))
    );

    logoutToken$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.logoutToken),
            exhaustMap((url) =>
                this.auth.logoutUser().pipe(
                    map(take => {
                        console.log(take, 'logging out');
                        
                        localStorage.clear();
                        this.clearCookies()
                        this.document.location.href = `${this._url.getLogoutUrl()}/auth/get-started?app=joble&redirect=${url.url}`
                        return AuthActions.logoutSuccess()
                    }),
                    catchError(err => {
                        this.clearCookies()
                        console.log('i got to this');
                        
                        this.document.location.href = `${this._url.getLogoutUrl()}/auth/get-started?app=joble&redirect=${url.url}`
                        return of(AuthActions.logoutFailure({ err }))
                    })
                )
            ))
    );

    resetToken$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.refreshToken),
            exhaustMap(({ token }) =>
                this.auth.refreshToken(token).pipe(
                    map(toke => AuthActions.refreshTokenSuccess({ toke })),
                    catchError(err => throwError(() => err))
                )
            )
        )
        // this.user.subscribe((el: any) =>{
        //   el.RefreshToken = token
        //   let newuser = el
        //   this.store$.select(AuthActions.selectRefreshToken)
    );

    login$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.loginUser),
            exhaustMap(({ credentials }) =>
                this.auth.login(credentials).pipe(
                    map(user => AuthActions.loginSuccess({ user })),
                    catchError(err => of(AuthActions.loginFailed({ err })))
                ))
        )
    );

    unemployedLogin$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.unemployedLoginUser),
            exhaustMap(({ credentials }) =>
                this.auth.unemployedLogin(credentials).pipe(
                    map(user => AuthActions.unemployedLoginSuccess({ user })),
                    catchError(err => of(AuthActions.unemployedLoginFailed({ err })))
                ))
        )
    );


    initTenantReg$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.initializeTenantReg),
            exhaustMap(({ adminEmail }) =>
                this.auth.initTenantReg(adminEmail).pipe(
                    map(res => console.log(res)),
                    map((res: any) => AuthActions.initTenantRegSuccess({ res, adminEmail })),
                    catchError(err => of(AuthActions.initTenantRegFailure({ err })))
                ))
        )
    );

    initUnemployedReg$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.initializeUnemployedReg),
            exhaustMap(({ email }) =>
                this.auth.initUnemployedReg(email).pipe(
                    map(res => console.log(res)),
                    map((res: any) => AuthActions.initUnemployedRegSuccess({ res, email })),
                    catchError(err => of(AuthActions.initUnemployedRegFailure({ err })))
                ))
        )
    );


    verifyOTP$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.verifyTenantOTP),
            exhaustMap(({ otp, adminEmail }) =>
                this.auth.verifyOTP(otp, adminEmail).pipe(
                    map(res => console.log(res)),
                    map((res: any) => AuthActions.verifyTenantOTPSuccess({ res })),
                    catchError(err => of(AuthActions.verifyTenantOTPFailed({ err })))
                ))
        )
    );

    verifyUnemployedOTP$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.verifyUnemployedOTP),
            exhaustMap(({ otp, adminEmail }) =>
                this.auth.verifyUnemployedOTP(otp, adminEmail).pipe(
                    map(res => console.log(res)),
                    map((res: any) => AuthActions.verifyUnemployedOTPSuccess({ res })),
                    catchError(err => of(AuthActions.verifyUnemployedOTPFailed({ err })))
                ))
        )
    );


    registerTenant$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.registerTenant),
            exhaustMap(({ tenant }) =>
                this.auth.registerTenant(tenant).pipe(
                    map(res => console.log(res)),
                    map(res => AuthActions.registerTenantSuccess({ res })),
                    catchError(err => of(AuthActions.registerTenantFailure({ err })))
                ))
        )
    );

    registerUnemployed$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.registerUnemployed),
            exhaustMap(({ unemployed }) =>
                this.auth.registerUnemployed(unemployed).pipe(
                    map(res => console.log(res)),
                    map(res => AuthActions.registerUnemployedSuccess({ res })),
                    catchError(err => of(AuthActions.registerUnemployedFailure({ err })))
                ))
        )
    );


    initForgottenPassword$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.initForgottenPassword),
            exhaustMap(({ email }) =>
                this.auth.initForgottenPassword(email).pipe(
                    map(res => AuthActions.initForgottenPasswordSuccess({ res })),
                    catchError(err => of(AuthActions.initForgottenPasswordFailure({ err })))
                ))
        )
    );

    verifyForgottenPasswordOTP$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.verifyForgottenPasswordOTP),
            exhaustMap(({ otp, adminEmail }) =>
                // exhaustMap(({ email, newPassword }) =>
                this.auth.verifyForgottenPasswordOTP(otp, adminEmail).pipe(
                    // this.auth.verifyForgottenPasswordOTP(email, newPassword).pipe(
                    map(res => console.log(res)),
                    map(res => AuthActions.verifyForgottenPasswordOTPSuccess({ res })),
                    catchError(err => of(AuthActions.verifyForgottenPasswordOTPFailure({ err })))
                ))
        )
    );

    // resetPasswordOTP$ = createEffect(() =>
    //     this.actions$.pipe(
    //     ofType(AuthActions.resetForgottenPassword),
    //     exhaustMap(({ otp, adminEmail }) =>
    //         this.auth.resetPassword(otp, adminEmail).pipe(
    //         map(res =>  console.log(res)),
    //         map(res => AuthActions.verifyForgottenPasswordOTPSuccess({ res })),
    //         catchError(err => of(AuthActions.verifyForgottenPasswordOTPFailure({ err })))
    //         ))
    //     )
    // );



    private returnUrl: string = '';

    constructor(private actions$: Actions,
        private router: Router,
        private auth: AuthService,
        private _url: BaseUrlService,
        private cookie$: CookieService,
        @Inject(DOCUMENT) private document: Document,
        private store: Store<AppState>) {

        this.router.events.subscribe(event => {
            if (event instanceof NavigationEnd) {
                this.returnUrl = event.url;
            }
        });
    }

    clearCookies(){
        this.cookie$.delete('token', '/', '.'+environment.domain)
        this.cookie$.delete('refreshToken', '/', '.'+environment.domain)
        this.cookie$.delete('subdomain', '/', '.'+environment.domain)
        this.cookie$.delete('AccountType', '/', '.'+environment.domain)
    }
}
