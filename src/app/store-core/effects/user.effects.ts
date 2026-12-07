// Angular
import { Injectable } from "@angular/core";
import { NavigationEnd, Router } from "@angular/router";
// RxJS
import { catchError, exhaustMap, filter, map, mergeMap, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { defer, Observable, of } from 'rxjs';
// NGRX
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Action, select, Store } from '@ngrx/store';

import { AppState } from "@store/index";
import * as userActions from '@store/user.store';
import { environment } from "src/environments/environments";
import { AuthService } from "src/app/suite/features/shared/services/auth.service";
import { UserService } from "src/app/suite/features/shared/services/user.service";
import { UserModel } from "src/app/suite/features/shared/models/user/user.model";
import { QueryResultsModel } from "src/app/suite/features/shared/models/base/query-results.modet";
import { NotifierService } from "src/app/suite/features/shared/services/notifier.service";
import { httpErrorMessage } from 'src/app/suite/features/shared/helpers/http.helper';

@Injectable()
export class UserEffects {
    delayTime = 700;

    getTenantUsers$ = createEffect(() => 
        this.actions$.pipe(
            ofType(userActions.getTenantUsers),
            tap(() => this.notifier.updateLoading(true)),
            switchMap(({ tenantId }) =>
                this.user$.fetchTenantUsers(tenantId).pipe(
                    map((res) => {
                        let result: QueryResultsModel = {
                            items: res.Data,
                            pageNumber: 1,
                            pageSize: res.Data.length,
                            totalCount: res.Data.length,
                        };
                     console.log(res);
                     console.log(result);

                    setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);

                    return userActions.getTenantUsersSuccess({ result })
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of( userActions.getTenantUsersFailure({ err: httpErrorMessage(err) }))
                    }))
                )
            )
    );
    
    searchUsers$ = createEffect(() => 
        this.actions$.pipe(
            ofType(userActions.searchUsers),
            tap(() => this.notifier.updateLoading(true)),
            switchMap(({ page }) =>
                this.user$.searchUsers({
                        pageNumber: page.pageNumber, 
                        pageSize: page.pageSize, 
                        search: page.search
                    }).pipe(
                    map((res) => {
                        let result: QueryResultsModel = {
                            items: res.Data.Items,
                            pageNumber: res.Data.PageNumber,
                            pageSize: res.Data.PageSize,
                            totalCount: res.Data.TotalSize,
                        };
                     console.log(res);
                     console.log(result);
                    setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);

                    return userActions.userSearchResults({ result })
                    }),
                      catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(err)
                    }))
                )
            )
    );
    
    searchTenantTeamMembers$ = createEffect(() => 
        this.actions$.pipe(
            ofType(userActions.searchTeamMembers),
            tap(() => this.notifier.updateLoading(true)),
            switchMap(({ nameParam }) =>
                this.user$.fetchTenantTeamMembers(nameParam).pipe(
                    map((res) => {
                     console.log(res);
                    setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);

                    return userActions.teamMemberSearchResults({ result: res.Data })
                    }),
                      catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(err)
                    }))
                )
            )
    );

    loadUsers$ = createEffect(() => 
        this.actions$.pipe(
            ofType(userActions.fetchUsers),
            switchMap(({ page }) =>
                this.user$.fetchUsers({pageNumber: page.pageNumber, pageSize: page.pageSize })
                .pipe(
                    map((res) => {
                        let result: QueryResultsModel = {
                            items: res.Data.Items,
                            pageNumber: res.Data.PageNumber,
                            pageSize: res.Data.PageSize,
                            totalCount: res.Data.TotalSize,
                        };
                     console.log(res);
                    return userActions.fetchUsersSuccess({ result })
                    }),
                    catchError(err => of(userActions.fetchUsersFailure({ err: httpErrorMessage(err) })))
                    )
                )
            )
    );

    inviteUser$ = createEffect(() => 
        this.actions$.pipe(
            ofType(userActions.inviteUser),
            switchMap(({ userData }) =>
                this.user$.inviteUser(userData)
                .pipe(
                    map((res) => {
                       
                     console.log(res);
                    return userActions.inviteUserSuccess()
                    }),
                    catchError(err => of(userActions.inviteUserFailure({ err })))
                    )
                )
            )
    );

    getUserDetails = createEffect(() =>
        this.actions$.pipe(
            ofType(userActions.getLoggedInUser),            
            switchMap(({userId}) =>
                this.user$.getUserbyId(userId)
                .pipe(
                    map((res)=>{
                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);
                        console.log(res);
                        return userActions.getLoggedInUserSuccess(res)
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(userActions.getLoggedInUserFailure({err}))})
                ))
        )
    )

    getUserProfile = createEffect(() =>
        this.actions$.pipe(
            ofType(userActions.getUserProfile), 
            tap(() => this.notifier.updateLoading(true)),           
            switchMap(({userId}) =>
                this.user$.getUserProfile(userId)
                .pipe(
                    map((res)=>{
                         console.log(res)
                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);

                        return userActions.getUserProfileSuccess(res.Data)
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(userActions.getUserProfileFailure({err}))})
                ))
        )
    )

    updateUserProfile = createEffect(() =>
        this.actions$.pipe(
            ofType(userActions.updateUserProfile),    
            tap(() => this.notifier.updateLoading(true)),        
            switchMap(({userData, userType}) =>
                this.user$.updateUserProfile(userData, userType)
                .pipe(
                    map((res)=>{
                         console.log(res)
                        setTimeout(() => { this.notifier.updateLoading(false);}, this.delayTime);
                        return userActions.updateUserProfileSuccess(res['Data'])
                    }),
                    catchError(err => {
                        this.notifier.updateLoading(false);
                        return of(userActions.updateUserProfileFailure({err}))})
                ))
        )
    )

    // createUsers$ = createEffect(() => 
    //     this.actions$.pipe(
    //         ofType(userActions.addUser),
    //         mergeMap(({ user }) =>
    //             this.user$.createUser(user).pipe(
    //                 map((res) => {
                        
    //                   console.log(res);
    //                    return userActions.addUserSuccess({user: new UserModel()})
    //                 }),
    //                 catchError(err => of(userActions.addUserFailure({ err })))
    //                 )
    //             )
    //         )
    // );

    private returnUrl: string = '';

    constructor(
        private actions$: Actions,
        private user$: UserService,
        private notifier: NotifierService,
        private router: Router,
        private store: Store<AppState>) { 
            this.router.events.subscribe(event => {
                if (event instanceof NavigationEnd) {
                this.returnUrl = event.url;
                }
            });
        }
}
